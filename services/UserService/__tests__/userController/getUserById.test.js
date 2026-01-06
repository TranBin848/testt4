const getUserById = require("../../controllers/userController/getUserById");

describe("getUserById", () => {
  let mockPool;
  let handler;
  let mockReq;
  let mockRes;

  beforeEach(() => {
    mockPool = {
      query: jest.fn(),
    };

    handler = getUserById({ pool: mockPool });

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

  it("should return user when found", async () => {
    const mockUser = {
      id: 1,
      name: "John Doe",
      email: "john@example.com",
      phone: "0123456789",
      gender: "male",
      birthdate: "1990-01-01",
      role: "user",
      points: 100,
      rank: "silver",
    };

    mockReq.params.id = "1";
    mockPool.query.mockResolvedValue({ rows: [mockUser] });

    await handler(mockReq, mockRes);

    expect(mockPool.query).toHaveBeenCalledWith(
      "SELECT id, name, email, phone, gender, birthdate, role, points, rank FROM users WHERE id = $1",
      ["1"]
    );
    expect(mockRes.json).toHaveBeenCalledWith(mockUser);
    expect(mockRes.status).not.toHaveBeenCalled();
  });

  it("should return 404 when user not found", async () => {
    mockReq.params.id = "999";
    mockPool.query.mockResolvedValue({ rows: [] });

    await handler(mockReq, mockRes);

    expect(mockRes.status).toHaveBeenCalledWith(404);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: "User không tồn tại",
    });
  });

  it("should return 500 on database error", async () => {
    mockReq.params.id = "1";
    mockPool.query.mockRejectedValue(new Error("Database connection failed"));

    await handler(mockReq, mockRes);

    expect(mockRes.status).toHaveBeenCalledWith(500);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: "Lỗi server: Database connection failed",
    });
  });
});
