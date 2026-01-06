const deleteFood = require("../../controllers/foodController/deleteFood");

describe("deleteFood", () => {
  let mockFood;
  let handler;
  let mockReq;
  let mockRes;

  beforeAll(() => {
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  beforeEach(() => {
    // Mock Food model
    mockFood = {
      findByIdAndDelete: jest.fn(),
    };

    // Create handler
    handler = deleteFood({ Food: mockFood });

    // Mock request and response
    mockReq = {
      params: {},
    };

    mockRes = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("Success cases", () => {
    it("should delete food successfully with valid ID", async () => {
      const deletedFood = {
        _id: "507f1f77bcf86cd799439011",
        name: "Popcorn",
        price: 50000,
      };

      mockReq.params.id = "507f1f77bcf86cd799439011";
      mockFood.findByIdAndDelete.mockResolvedValue(deletedFood);

      await handler(mockReq, mockRes);

      expect(mockFood.findByIdAndDelete).toHaveBeenCalledWith(
        "507f1f77bcf86cd799439011"
      );
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "Xóa món ăn thành công",
      });
      expect(mockRes.status).not.toHaveBeenCalled();
    });
  });

  describe("Not found cases", () => {
    it("should return 404 when food is not found", async () => {
      mockReq.params.id = "507f1f77bcf86cd799439011";
      mockFood.findByIdAndDelete.mockResolvedValue(null);

      await handler(mockReq, mockRes);

      expect(mockFood.findByIdAndDelete).toHaveBeenCalledWith(
        "507f1f77bcf86cd799439011"
      );
      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: "Không tìm thấy món ăn để xóa",
      });
    });
  });

  describe("Error cases", () => {
    it("should return 400 when database delete fails", async () => {
      mockReq.params.id = "507f1f77bcf86cd799439011";
      mockFood.findByIdAndDelete.mockRejectedValue(new Error("Database error"));

      await handler(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: "Lỗi khi xóa món ăn",
        details: "Database error",
      });
    });
  });
});
