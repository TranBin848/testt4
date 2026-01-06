const mongoose = require("mongoose");
const getFoodById = require("../../controllers/foodController/getFoodById");

describe("getFoodById", () => {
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
      findById: jest.fn(),
    };

    // Create handler
    handler = getFoodById({ Food: mockFood });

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
    it("should return food when valid ID is provided", async () => {
      const mockFoodItem = {
        _id: "507f1f77bcf86cd799439011",
        name: "Popcorn",
        price: 50000,
        isAvailable: true,
      };

      mockReq.params.id = "507f1f77bcf86cd799439011";
      mockFood.findById.mockResolvedValue(mockFoodItem);

      await handler(mockReq, mockRes);

      expect(mockFood.findById).toHaveBeenCalledWith(
        "507f1f77bcf86cd799439011"
      );
      expect(mockRes.json).toHaveBeenCalledWith(mockFoodItem);
      expect(mockRes.status).not.toHaveBeenCalled();
    });
  });

  describe("Validation cases", () => {
    it("should return 400 for invalid ObjectId format", async () => {
      mockReq.params.id = "invalid-id";

      await handler(mockReq, mockRes);

      expect(mockFood.findById).not.toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "ID không hợp lệ" });
    });
  });

  describe("Not found cases", () => {
    it("should return 404 when food is not found", async () => {
      mockReq.params.id = "507f1f77bcf86cd799439011";
      mockFood.findById.mockResolvedValue(null);

      await handler(mockReq, mockRes);

      expect(mockFood.findById).toHaveBeenCalledWith(
        "507f1f77bcf86cd799439011"
      );
      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: "Không tìm thấy món ăn",
      });
    });
  });

  describe("Error cases", () => {
    it("should return 500 when database query fails", async () => {
      mockReq.params.id = "507f1f77bcf86cd799439011";
      mockFood.findById.mockRejectedValue(new Error("Database error"));

      await handler(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: "Lỗi khi lấy món ăn",
      });
    });
  });
});
