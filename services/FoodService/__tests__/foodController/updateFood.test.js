const mongoose = require("mongoose");
const updateFood = require("../../controllers/foodController/updateFood");

describe("updateFood", () => {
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
      findByIdAndUpdate: jest.fn(),
    };

    // Create handler
    handler = updateFood({ Food: mockFood });

    // Mock request and response
    mockReq = {
      params: {},
      body: {},
      file: null,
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
    it("should update food successfully with valid data", async () => {
      const updatedFood = {
        _id: "507f1f77bcf86cd799439011",
        name: "Updated Popcorn",
        price: 55000,
        isAvailable: true,
      };

      mockReq.params.id = "507f1f77bcf86cd799439011";
      mockReq.body.data = JSON.stringify({
        name: "Updated Popcorn",
        price: 55000,
      });

      mockFood.findByIdAndUpdate.mockResolvedValue(updatedFood);

      await handler(mockReq, mockRes);

      expect(mockFood.findByIdAndUpdate).toHaveBeenCalledWith(
        "507f1f77bcf86cd799439011",
        expect.objectContaining({
          name: "Updated Popcorn",
          price: 55000,
        }),
        { new: true }
      );
      expect(mockRes.json).toHaveBeenCalledWith(updatedFood);
      expect(mockRes.status).not.toHaveBeenCalled();
    });

    it("should update food with new image", async () => {
      const updatedFood = {
        _id: "507f1f77bcf86cd799439011",
        name: "Popcorn",
        price: 50000,
        imageUrl: "uploads/new-image-123.jpg",
      };

      mockReq.params.id = "507f1f77bcf86cd799439011";
      mockReq.body.data = JSON.stringify({
        name: "Popcorn",
        price: 50000,
      });
      mockReq.file = {
        filename: "new-image-123.jpg",
      };

      mockFood.findByIdAndUpdate.mockResolvedValue(updatedFood);

      await handler(mockReq, mockRes);

      expect(mockFood.findByIdAndUpdate).toHaveBeenCalledWith(
        "507f1f77bcf86cd799439011",
        expect.objectContaining({
          imageUrl: expect.stringContaining("new-image-123.jpg"),
        }),
        { new: true }
      );
    });
  });

  describe("Validation cases", () => {
    it("should return 400 for invalid ObjectId", async () => {
      mockReq.params.id = "invalid-id";
      mockReq.body.data = JSON.stringify({ name: "Test" });

      await handler(mockReq, mockRes);

      expect(mockFood.findByIdAndUpdate).not.toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "ID không hợp lệ" });
    });
  });

  describe("Not found cases", () => {
    it("should return 404 when food is not found", async () => {
      mockReq.params.id = "507f1f77bcf86cd799439011";
      mockReq.body.data = JSON.stringify({ name: "Updated Name" });

      mockFood.findByIdAndUpdate.mockResolvedValue(null);

      await handler(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: "Món ăn không tồn tại",
      });
    });
  });

  describe("Error cases", () => {
    it("should return 500 when database update fails", async () => {
      mockReq.params.id = "507f1f77bcf86cd799439011";
      mockReq.body.data = JSON.stringify({ name: "Test" });

      mockFood.findByIdAndUpdate.mockRejectedValue(new Error("Database error"));

      await handler(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: "Lỗi máy chủ",
        details: "Database error",
      });
    });
  });
});
