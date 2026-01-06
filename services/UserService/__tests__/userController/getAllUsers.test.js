const getAllUsers = require("../../controllers/userController/getAllUsers");

describe("getAllUsers", () => {
  let mockPool;
  let handler;
  let mockReq;
  let mockRes;

  beforeEach(() => {
    mockPool = {
      query: jest.fn(),
    };

    handler = getAllUsers({ pool: mockPool });

    mockReq = {};

    mockRes = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should return all users successfully", async () => {
    const mockUsers = [
      {
        id: 1,
        name: "John Doe",
        email: "john@example.com",
        phone: "0123456789",
        gender: "male",
        birthdate: "1990-01-01",
        role: "user",
        points: 100,
        rank: "silver",
      },
      {
        id: 2,
        name: "Jane Smith",
        email: "jane@example.com",
        phone: "0987654321",
        gender: "female",
        birthdate: "1992-05-15",
        role: "user",
        points: 250,
        rank: "gold",
      },
    ];

    mockPool.query.mockResolvedValue({ rows: mockUsers });

    await handler(mockReq, mockRes);

    expect(mockPool.query).toHaveBeenCalledWith(
      expect.stringContaining(
        "SELECT id, name, email, phone, gender, birthdate, role, points, rank"
      )
    );
    expect(mockPool.query).toHaveBeenCalledWith(
      expect.stringContaining("WHERE role = 'user'")
    );
    expect(mockPool.query).toHaveBeenCalledWith(
      expect.stringContaining("ORDER BY id ASC")
    );
    expect(mockRes.json).toHaveBeenCalledWith(mockUsers);
    expect(mockRes.status).not.toHaveBeenCalled();
  });

  it("should return 500 on database error", async () => {
    mockPool.query.mockRejectedValue(new Error("Database connection failed"));

    await handler(mockReq, mockRes);

    expect(mockRes.status).toHaveBeenCalledWith(500);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: "Lỗi server khi lấy danh sách user: Database connection failed",
    });
  });
});
