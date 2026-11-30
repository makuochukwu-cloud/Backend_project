import type { NextFunction, Request, Response } from "express";
import { Users } from "../data/models/user.model.js";
import type { UserParam } from "../type.js";
import { HashPassword, VerifyHash, CreateToken } from "../helper.js";
import { upload } from "../middleware/index.js";

export const createUser = async (req: Request, res: Response) => {
  const passwordPattern =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{8,}$/;

  const userData: UserParam = req.body;

  // Check the plain password before hashing it.
  if (!passwordPattern.test(userData.password)) {
    return res.status(400).json({
      message: "Password does not meet the requirements.",
    });
  }

  try {
    const { password, ...userDetails } = userData;
    const hashedPassword = await HashPassword(password);

    const user = await Users.createUser({
      ...userDetails,
      password: hashedPassword,
    });

    return res.status(201).json({
      message: "Account created successfully",
      data: {
        id: user._id,
        email: user.email,
        phoneNo: user.phoneNo,
        address: user.address,
        gender: user.gender,
        age: user.age,
        relationshipStatus: user.relationshipStatus,
      },
    });
  } catch (error) {
    console.error(error); // Mongoose will report an invalid email here
    return res.status(400).json({
      data: null,
      message: "Error creating account",
    });
  }
};

export const loginUser = async (req: Request, res: Response) => {
  const userData: UserParam = req.body;

  try {
    const user = await Users.findOne({ email: userData.email });

    if (!user) {
      return res
        .status(401)
        .json({ data: null, message: "Invalid email or password" });
    }

    const passwordMatches = await VerifyHash(userData.password, user.password);

    if (!passwordMatches) {
      return res
        .status(401)
        .json({ data: null, message: "Invalid email or password" });
    }

    const token = CreateToken(user);

    return res.status(200).json({
      message: "Login successful!",
      token,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      data: null,
      message: "Server Error",
    });
  }
};

export const uploadLocalFile = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!req.file) {
    return res.status(400).json({
      error: "No file uploaded.",
    });
  }

  return res.status(200).json({
    message: "File uploaded successfully to local disk.",
    file: {
      originalName: req.file.originalname,
      storedName: req.file.filename,
      path: req.file.path,
      size: req.file.size,
      mimeType: req.file.mimetype,
    },
  });
};

export const updateProfilePhoto = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "No profile photo uploaded",
      });
    }

    const user = res.locals.user;

    if (!user) {
      return res.status(401).json({
        message: "User not authenticated",
      });
    }

    // Generate image URL
    const profilePhoto = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

    // Update user's profile photo
    const updatedUser = await Users.findByIdAndUpdate(
      user._id,
      { profilePhoto },
      { new: true },
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "Profile photo updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Failed to update profile photo",
    });
  }
};

export const uploadMultipleFiles = async (req: Request, res: Response) => {
  try {
    const files = req.files as Express.Multer.File[];

    if (!files || files.length === 0) {
      return res.status(400).json({
        message: "No files uploaded",
      });
    }

    const uploadedFiles = files.map((file) => ({
      originalName: file.originalname,
      storedName: file.filename,
      path: file.path,
      size: file.size,
      mimeType: file.mimetype,
    }));

    return res.status(200).json({
      message: "Files uploaded successfully",
      count: uploadedFiles.length,
      files: uploadedFiles,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "File upload failed",
    });
  }
};

export const addCreditCard = async (req: Request, res: Response) => {
  try {
    const user = res.locals.user;

    const updatedUser = await Users.addCreditCard(
      user._id.toString(),
      req.body,
    );

    return res.status(200).json({
      message: "Credit card added successfully",
      data: updatedUser,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Failed to add credit card",
    });
  }
};

export const getCard = async (req: Request, res: Response) => {
  try {
    const user = res.locals.user;

    const card = await Users.getCard(user._id.toString());

    return res.status(200).json({
      message: "Credit card retrieved successfully",
      data: card,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Failed to retrieve credit card",
    });
  }
};

export const createOrder = async (req: Request, res: Response) =>{
  
}