const getAllFoods = require("../../controllers/foodController/getAllFoods");

describe("getAllFoods", () => {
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
      find: jest.fn(),
    };

    // Create handler
    handler = getAllFoods({ Food: mockFood });

    // Mock request and response
    mockReq = {
      query: {},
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
    it("should return all foods when no filter is provided", async () => {
      const mockFoods = [
        { _id: "1", name: "Popcorn", price: 50000, isAvailable: true },
        { _id: "2", name: "Coke", price: 30000, isAvailable: false },
      ];

      mockFood.find.mockResolvedValue(mockFoods);

      await handler(mockReq, mockRes);

      expect(mockFood.find).toHaveBeenCalledWith({});
      expect(mockRes.json).toHaveBeenCalledWith(mockFoods);
    });

    it("should filter foods by isAvailable=true", async () => {
      const mockFoods = [
        { _id: "1", name: "Popcorn", price: 50000, isAvailable: true },
      ];

      mockReq.query.isAvailable = "true";
      mockFood.find.mockResolvedValue(mockFoods);

      await handler(mockReq, mockRes);

      expect(mockFood.find).toHaveBeenCalledWith({ isAvailable: true });
      expect(mockRes.json).toHaveBeenCalledWith(mockFoods);
    });

    it("should filter foods by isAvailable=false", async () => {
      const mockFoods = [
        { _id: "2", name: "Coke", price: 30000, isAvailable: false },
      ];

      mockReq.query.isAvailable = "false";
      mockFood.find.mockResolvedValue(mockFoods);

      await handler(mockReq, mockRes);

      expect(mockFood.find).toHaveBeenCalledWith({ isAvailable: false });
      expect(mockRes.json).toHaveBeenCalledWith(mockFoods);
    });
  });

  describe("Error cases", () => {
    it("should return 500 error when database query fails", async () => {
      mockFood.find.mockRejectedValue(new Error("Database error"));

      await handler(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: "Lỗi lấy danh sách món ăn",
      });
    });
  });
});
