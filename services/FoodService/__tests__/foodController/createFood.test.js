const createFood = require("../../controllers/foodController/createFood");

describe("createFood", () => {
  let mockFood;
  let handler;
  let mockReq;
  let mockRes;

  beforeAll(() => {
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  beforeEach(() => {
    // Mock Food model
    mockFood = jest.fn().mockImplementation((data) => {
      return {
        ...data,
        save: jest.fn().mockResolvedValue({ _id: "newId", ...data }),
      };
    });

    // Create handler
    handler = createFood({ Food: mockFood });

    // Mock request and response
    mockReq = {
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
    it("should create food with required fields", async () => {
      mockReq.body = {
        name: "Popcorn",
        price: 50000,
      };

      await handler(mockReq, mockRes);

      expect(mockFood).toHaveBeenCalledWith({
        name: "Popcorn",
        price: 50000,
      });
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "Thêm món ăn thành công",
        food: expect.objectContaining({
          name: "Popcorn",
          price: 50000,
        }),
      });
    });

    it("should create food with image upload (form-data)", async () => {
      mockReq.body = {
        data: JSON.stringify({
          name: "Hotdog",
          price: 45000,
        }),
      };
      mockReq.file = {
        filename: "hotdog-123.jpg",
      };

      await handler(mockReq, mockRes);

      expect(mockFood).toHaveBeenCalledWith({
        name: "Hotdog",
        price: 45000,
        imageUrl: expect.stringContaining("hotdog-123.jpg"),
      });
      expect(mockRes.status).toHaveBeenCalledWith(201);
    });
  });

  describe("Validation cases", () => {
    it("should return 400 when required fields are missing", async () => {
      mockReq.body = {
        description: "Some description",
      };

      await handler(mockReq, mockRes);

      expect(mockFood).not.toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: "Thiếu trường bắt buộc: name hoặc price",
      });
    });

    it("should return 400 for invalid JSON in data field", async () => {
      mockReq.body = {
        data: "invalid json string",
      };

      await handler(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: "Dữ liệu JSON trong 'data' không hợp lệ",
      });
    });
  });

  describe("Error cases", () => {
    it("should return 400 when save fails", async () => {
      mockReq.body = {
        name: "Test Food",
        price: 50000,
      };

      mockFood.mockImplementationOnce((data) => ({
        ...data,
        save: jest.fn().mockRejectedValue(new Error("Database error")),
      }));

      await handler(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: "Lỗi khi thêm món ăn",
        details: "Database error",
      });
    });
  });
});
