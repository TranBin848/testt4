const createTheaterController = require("../controllers/theaterController");
const fs = require("fs");

// Mock fs module
jest.mock("fs", () => ({
  unlink: jest.fn((path, callback) => callback(null)),
  unlinkSync: jest.fn(),
}));

describe("theaterController", () => {
  let mockPool;
  let theaterController;

  beforeAll(() => {
    // Suppress console.error during tests
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  beforeEach(() => {
    // Create mock pool
    mockPool = {
      query: jest.fn(),
    };

    // Create controller instance
    theaterController = createTheaterController({ pool: mockPool });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("getAllTheaters", () => {
    it("should return all theaters successfully", async () => {
      const mockTheaters = [
        { id: 1, name: "Theater 1", location: "Location 1" },
        { id: 2, name: "Theater 2", location: "Location 2" },
      ];

      mockPool.query.mockResolvedValue({ rows: mockTheaters });

      const req = {};
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      await theaterController.getAllTheaters(req, res);

      expect(mockPool.query).toHaveBeenCalledWith("SELECT * FROM theaters ORDER BY id DESC");
      expect(res.json).toHaveBeenCalledWith(mockTheaters);
    });

    it("should handle errors when getting all theaters", async () => {
      mockPool.query.mockRejectedValue(new Error("Database error"));

      const req = {};
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      await theaterController.getAllTheaters(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        error: "Database error",
      });
    });
  });

  describe("getTheaterById", () => {
    it("should return theater by id successfully", async () => {
      const mockTheater = { id: 1, name: "Theater 1", location: "Location 1" };

      mockPool.query.mockResolvedValue({ rows: [mockTheater] });

      const req = { params: { id: "1" } };
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      await theaterController.getTheaterById(req, res);

      expect(mockPool.query).toHaveBeenCalledWith(
        "SELECT * FROM theaters WHERE id = $1",
        ["1"]
      );
      expect(res.json).toHaveBeenCalledWith(mockTheater);
    });

    it("should return 404 if theater not found", async () => {
      mockPool.query.mockResolvedValue({ rows: [] });

      const req = { params: { id: "999" } };
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      await theaterController.getTheaterById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Theater not found" });
    });

    it("should handle errors when getting theater by id", async () => {
      mockPool.query.mockRejectedValue(new Error("Database error"));

      const req = { params: { id: "1" } };
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      await theaterController.getTheaterById(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        error: "Database error",
      });
    });
  });

  describe("getTheaterGallery", () => {
    it("should return theater gallery successfully", async () => {
      const mockGallery = [
        { id: 1, image_url: "/uploads/image1.jpg" },
        { id: 2, image_url: "/uploads/image2.jpg" },
      ];

      mockPool.query.mockResolvedValue({ rows: mockGallery });

      const req = { params: { id: "1" } };
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      await theaterController.getTheaterGallery(req, res);

      expect(mockPool.query).toHaveBeenCalledWith(
        "SELECT id, image_url FROM theater_galleries WHERE theater_id = $1 ORDER BY id DESC",
        ["1"]
      );
      expect(res.json).toHaveBeenCalledWith(mockGallery);
    });

    it("should return empty array if theater has no gallery", async () => {
      mockPool.query.mockResolvedValue({ rows: [] });

      const req = { params: { id: "999" } };
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      await theaterController.getTheaterGallery(req, res);

      expect(res.json).toHaveBeenCalledWith([]);
    });

    it("should handle errors when getting theater gallery", async () => {
      mockPool.query.mockRejectedValue(new Error("Database error"));

      const req = { params: { id: "1" } };
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      await theaterController.getTheaterGallery(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        error: "Lỗi khi lấy ảnh gallery.",
      });
    });
  });

  describe("createTheater", () => {
    it("should create theater with images successfully", async () => {
      const mockTheater = { id: 1, name: "Theater 1" };
      mockPool.query.mockResolvedValue({
        rows: [mockTheater],
      });

      const req = {
        body: {
          data: JSON.stringify({
            name: "Theater 1",
            city: "City",
            district: "District",
            address: "Address",
            hotline: "0123456789",
          }),
        },
        files: [
          { filename: "image1.jpg" },
          { filename: "image2.jpg" },
        ],
      };
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      await theaterController.createTheater(req, res);

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining("INSERT INTO theaters"),
        expect.any(Array)
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(mockTheater);
    });

    it("should return 400 for duplicate theater name", async () => {
      const error = new Error("Duplicate");
      error.code = "23505";
      mockPool.query.mockRejectedValue(error);

      const req = {
        body: {
          data: JSON.stringify({ name: "Theater 1" }),
        },
        files: [],
      };
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      await theaterController.createTheater(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: "Tên rạp đã tồn tại. Vui lòng chọn tên khác.",
      });
    });

    it("should handle errors when creating theater", async () => {
      mockPool.query.mockRejectedValue(new Error("Database error"));

      const req = {
        body: {
          data: JSON.stringify({ name: "Theater 1" }),
        },
        files: [],
      };
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      await theaterController.createTheater(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ 
        error: "Thêm rạp thất bại. Vui lòng thử lại." 
      });
    });
  });

  describe("updateTheater", () => {
    it("should update theater successfully without changing images", async () => {
      const mockTheater = {
        id: 1,
        name: "Updated Theater",
      };

      mockPool.query.mockResolvedValue({ rows: [mockTheater] });

      const req = {
        params: { id: "1" },
        body: {
          data: JSON.stringify({
            name: "Updated Theater",
            latitude: 10.5,
            longitude: 20.5,
            status: "active",
            address: "New Address",
            hotline: "0123456789",
          }),
        },
        files: [],
      };
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      await theaterController.updateTheater(req, res);

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining("UPDATE theaters"),
        expect.any(Array)
      );
      expect(res.json).toHaveBeenCalledWith(mockTheater);
    });

    it("should update theater and add new images", async () => {
      const mockTheater = {
        id: 1,
        name: "Updated Theater",
      };

      mockPool.query.mockResolvedValue({ rows: [mockTheater] });

      const req = {
        params: { id: "1" },
        body: {
          data: JSON.stringify({
            name: "Updated Theater",
            deletedImages: [],
          }),
        },
        files: [
          { filename: "new1.jpg" },
          { filename: "new2.jpg" },
        ],
      };
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      await theaterController.updateTheater(req, res);

      expect(mockPool.query).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(mockTheater);
    });

    it("should return 404 if theater not found", async () => {
      mockPool.query.mockResolvedValue({ rows: [] });

      const req = {
        params: { id: "999" },
        body: {
          data: JSON.stringify({ name: "Theater" }),
        },
        files: [],
      };
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      await theaterController.updateTheater(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Theater not found" });
    });

    it("should handle errors when updating theater", async () => {
      mockPool.query.mockRejectedValue(new Error("Database error"));

      const req = {
        params: { id: "1" },
        body: {
          data: JSON.stringify({ name: "Theater" }),
        },
        files: [],
      };
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      await theaterController.updateTheater(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        error: "Cập nhật rạp thất bại.",
      });
    });
  });

  describe("deleteTheater", () => {
    it("should delete theater successfully", async () => {
      const mockTheater = { id: 1, name: "Theater 1" };

      mockPool.query.mockResolvedValue({ rows: [mockTheater] });

      const req = { params: { id: "1" } };
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      await theaterController.deleteTheater(req, res);

      expect(mockPool.query).toHaveBeenCalledWith(
        "DELETE FROM theaters WHERE id = $1 RETURNING *",
        ["1"]
      );
      expect(res.json).toHaveBeenCalledWith({
        message: "Theater deleted",
      });
    });

    it("should return 404 if theater not found", async () => {
      mockPool.query.mockResolvedValue({ rows: [] });

      const req = { params: { id: "999" } };
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      await theaterController.deleteTheater(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Theater not found" });
    });

    it("should handle errors when deleting theater", async () => {
      mockPool.query.mockRejectedValue(new Error("Database error"));

      const req = { params: { id: "1" } };
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      await theaterController.deleteTheater(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: "Database error" });
    });
  });
});
