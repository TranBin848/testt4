const signup = require("../../controllers/userController/signup");

describe("signup", () => {
  let mockPool;
  let mockBcrypt;
  let handler;
  let mockReq;
  let mockRes;

  beforeEach(() => {
    mockPool = {
      query: jest.fn(),
    };

    mockBcrypt = {
      hash: jest.fn(),
    };

    handler = signup({ pool: mockPool, bcrypt: mockBcrypt });

    mockReq = {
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

  it("should create user successfully", async () => {
    const userData = {
      name: "John Doe",
      email: "john@example.com",
      phone: "0123456789",
      gender: "male",
      birthdate: "1990-01-01",
      password: "password123",
      role: "user",
    };

    mockReq.body = userData;
    mockBcrypt.hash.mockResolvedValue("hashedPassword");
    mockPool.query.mockResolvedValue({ rows: [{ id: 1 }] });

    await handler(mockReq, mockRes);

    expect(mockBcrypt.hash).toHaveBeenCalledWith("password123", 10);
    expect(mockPool.query).toHaveBeenCalledWith(
      "INSERT INTO users(name, email, phone, gender, birthdate, password, role) VALUES($1, $2, $3, $4, $5, $6, $7) RETURNING id",
      [
        "John Doe",
        "john@example.com",
        "0123456789",
        "male",
        "1990-01-01",
        "hashedPassword",
        "user",
      ]
    );
    expect(mockRes.status).toHaveBeenCalledWith(201);
    expect(mockRes.json).toHaveBeenCalledWith({
      message: "Signup successfully",
      userId: 1,
    });
  });

  it("should return 400 when email already exists", async () => {
    mockReq.body = {
      name: "Test User",
      email: "existing@example.com",
      phone: "0123456789",
      gender: "male",
      birthdate: "1990-01-01",
      password: "password123",
    };

    mockBcrypt.hash.mockResolvedValue("hashedPassword");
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
    mockReq.body = {
      name: "Test User",
      email: "test@example.com",
      phone: "0987654321",
      gender: "female",
      birthdate: "1992-02-02",
      password: "password123",
    };

    mockBcrypt.hash.mockResolvedValue("hashedPassword");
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

  it("should return 500 on bcrypt hash error", async () => {
    mockReq.body = {
      name: "Test User",
      email: "test@example.com",
      phone: "0123456789",
      gender: "male",
      birthdate: "1990-01-01",
      password: "failhash",
    };

    mockBcrypt.hash.mockRejectedValue(new Error("Hashing failed"));

    await handler(mockReq, mockRes);

    expect(mockRes.status).toHaveBeenCalledWith(500);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: "Đăng ký thất bại. Vui lòng thử lại.",
    });
  });

  it("should return 500 on database error", async () => {
    mockReq.body = {
      name: "Test User",
      email: "test@example.com",
      phone: "0123456789",
      gender: "male",
      birthdate: "1990-01-01",
      password: "password",
    };

    mockBcrypt.hash.mockResolvedValue("hashedPassword");
    mockPool.query.mockRejectedValue(new Error("Database connection failed"));

    await handler(mockReq, mockRes);

    expect(mockRes.status).toHaveBeenCalledWith(500);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: "Đăng ký thất bại. Vui lòng thử lại.",
    });
  });
});
