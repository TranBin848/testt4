const updateUser = require("../../controllers/userController/updateUser");

describe("updateUser", () => {
  let mockPool;
  let handler;
  let mockReq;
  let mockRes;

  beforeEach(() => {
    mockPool = {
      query: jest.fn(),
    };

    handler = updateUser({ pool: mockPool });

    mockReq = {
      params: {},
      body: {},
    };

    mockRes = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should update user successfully", async () => {
    const updatedUser = {
      id: 1,
      name: "Updated Name",
      email: "updated@example.com",
      phone: "0999888777",
      gender: "male",
      birthdate: "1990-05-15",
      role: "user",
      points: 100,
      rank: "silver",
    };

    mockReq.params.id = "1";
    mockReq.body = {
      name: "Updated Name",
      email: "updated@example.com",
      phone: "0999888777",
      gender: "male",
      birthdate: "1990-05-15",
    };

    mockPool.query.mockResolvedValue({ rowCount: 1, rows: [updatedUser] });

    await handler(mockReq, mockRes);

    expect(mockPool.query).toHaveBeenCalledWith(
      expect.stringContaining("UPDATE users"),
      [
        "Updated Name",
        "updated@example.com",
        "0999888777",
        "male",
        "1990-05-15",
        1,
      ]
    );
    expect(mockRes.json).toHaveBeenCalledWith({
      message: "Cập nhật thông tin người dùng thành công.",
      user: updatedUser,
    });
    expect(mockRes.status).not.toHaveBeenCalled();
  });

  it("should return 404 when user not found", async () => {
    mockReq.params.id = "999";
    mockReq.body = {
      name: "Test",
      email: "test@example.com",
      phone: "0123456789",
      gender: "male",
      birthdate: "1990-01-01",
    };

    mockPool.query.mockResolvedValue({ rowCount: 0, rows: [] });

    await handler(mockReq, mockRes);

    expect(mockRes.status).toHaveBeenCalledWith(404);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: "Người dùng không tồn tại.",
    });
  });

  it("should return 400 when email already exists", async () => {
    mockReq.params.id = "1";
    mockReq.body = {
      name: "User",
      email: "existing@example.com",
      phone: "0123456789",
      gender: "male",
      birthdate: "1990-01-01",
    };

    const duplicateError = new Error("Duplicate key");
    duplicateError.code = "23505";
    duplicateError.detail =
      "Key (email)=(existing@example.com) already exists.";
    mockPool.query.mockRejectedValue(duplicateError);

    await handler(mockReq, mockRes);

    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: "Email đã được sử dụng.",
    });
  });

  it("should return 400 when phone already exists", async () => {
    mockReq.params.id = "1";
    mockReq.body = {
      name: "User",
      email: "user@example.com",
      phone: "0987654321",
      gender: "female",
      birthdate: "1992-02-02",
    };

    const duplicateError = new Error("Duplicate key");
    duplicateError.code = "23505";
    duplicateError.detail = "Key (phone)=(0987654321) already exists.";
    mockPool.query.mockRejectedValue(duplicateError);

    await handler(mockReq, mockRes);

    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: "Số điện thoại đã được sử dụng.",
    });
  });

  it("should return 500 on database error", async () => {
    mockReq.params.id = "1";
    mockReq.body = {
      name: "User",
      email: "user@example.com",
      phone: "0123456789",
      gender: "male",
      birthdate: "1990-01-01",
    };

    mockPool.query.mockRejectedValue(new Error("Database connection failed"));

    await handler(mockReq, mockRes);

    expect(mockRes.status).toHaveBeenCalledWith(500);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: "Lỗi khi cập nhật: Database connection failed",
    });
  });
});
