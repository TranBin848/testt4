const login = require("../../controllers/userController/login");

describe("login", () => {
  let mockPool;
  let mockBcrypt;
  let mockJwt;
  let handler;
  let mockReq;
  let mockRes;

  beforeEach(() => {
    mockPool = {
      query: jest.fn(),
    };

    mockBcrypt = {
      compare: jest.fn(),
    };

    mockJwt = {
      sign: jest.fn(),
    };

    handler = login({ pool: mockPool, bcrypt: mockBcrypt, jwt: mockJwt });

    mockReq = {
      body: {},
    };

    mockRes = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };

    process.env.JWT_SECRET = "test-secret";
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should login successfully with valid credentials", async () => {
    const mockUser = {
      id: 1,
      name: "John Doe",
      email: "john@example.com",
      phone: "0123456789",
      gender: "male",
      birthdate: "1990-01-01",
      password: "hashedPassword",
      role: "user",
      points: 100,
      workplace: null,
    };

    mockReq.body = {
      email: "john@example.com",
      password: "password123",
    };

    mockPool.query.mockResolvedValue({ rows: [mockUser] });
    mockBcrypt.compare.mockResolvedValue(true);
    mockJwt.sign.mockReturnValue("mock-jwt-token");

    await handler(mockReq, mockRes);

    expect(mockPool.query).toHaveBeenCalledWith(
      "SELECT * FROM users WHERE email = $1",
      ["john@example.com"]
    );
    expect(mockBcrypt.compare).toHaveBeenCalledWith(
      "password123",
      "hashedPassword"
    );
    expect(mockJwt.sign).toHaveBeenCalledWith(
      { userId: 1, role: "user" },
      "test-secret",
      { expiresIn: "24h" }
    );
    expect(mockRes.json).toHaveBeenCalledWith({
      message: "Login successfully",
      token: "mock-jwt-token",
      user: {
        id: 1,
        name: "John Doe",
        email: "john@example.com",
        phone: "0123456789",
        gender: "male",
        birthdate: "1990-01-01",
        role: "user",
        points: 100,
        workplace: "",
      },
    });
    expect(mockRes.status).not.toHaveBeenCalled();
  });

  it("should return 401 when email does not exist", async () => {
    mockReq.body = {
      email: "nonexistent@example.com",
      password: "password",
    };

    mockPool.query.mockResolvedValue({ rows: [] });

    await handler(mockReq, mockRes);

    expect(mockBcrypt.compare).not.toHaveBeenCalled();
    expect(mockJwt.sign).not.toHaveBeenCalled();
    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: "Email không tồn tại!",
    });
  });

  it("should return 401 when password is incorrect", async () => {
    const mockUser = {
      id: 1,
      email: "john@example.com",
      password: "hashedPassword",
      role: "user",
    };

    mockReq.body = {
      email: "john@example.com",
      password: "wrongPassword",
    };

    mockPool.query.mockResolvedValue({ rows: [mockUser] });
    mockBcrypt.compare.mockResolvedValue(false);

    await handler(mockReq, mockRes);

    expect(mockBcrypt.compare).toHaveBeenCalledWith(
      "wrongPassword",
      "hashedPassword"
    );
    expect(mockJwt.sign).not.toHaveBeenCalled();
    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: "Sai mật khẩu!",
    });
  });

  it("should return 500 on database error", async () => {
    mockReq.body = {
      email: "test@example.com",
      password: "password",
    };

    mockPool.query.mockRejectedValue(new Error("Database connection failed"));

    await handler(mockReq, mockRes);

    expect(mockRes.status).toHaveBeenCalledWith(500);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: "Error: Database connection failed",
    });
  });

  it("should return 500 on bcrypt compare error", async () => {
    const mockUser = {
      id: 1,
      email: "test@example.com",
      password: "hashedPassword",
    };

    mockReq.body = {
      email: "test@example.com",
      password: "password",
    };

    mockPool.query.mockResolvedValue({ rows: [mockUser] });
    mockBcrypt.compare.mockRejectedValue(new Error("Bcrypt error"));

    await handler(mockReq, mockRes);

    expect(mockRes.status).toHaveBeenCalledWith(500);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: "Error: Bcrypt error",
    });
  });
});
