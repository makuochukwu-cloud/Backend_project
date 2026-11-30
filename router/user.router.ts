import express from "express";
import { createUser } from "../controllers/user.controller.js";
import { loginUser } from "../controllers/user.controller.js";
import { authenticateUser, requireAdmin } from "../middleware/index.js";
import { uploadLocalFile } from "../controllers/user.controller.js";
import { upload } from "../middleware/index.js";
import { updateProfilePhoto } from "../controllers/user.controller.js";
import { uploadMultipleFiles } from "../controllers/user.controller.js";
import { getCard, addCreditCard } from "../controllers/user.controller.js";

const router = express.Router();

router.post("/register", createUser);
router.post("/login", loginUser);
router.get("/me", authenticateUser, (req, res) => {
  const user = res.locals.user;

  return res.json({
    message: "Token accepted",
    data: {
      id: user._id,
      email: user.email,
      phoneNo: user.phoneNo,
      role: user.role,
    },
  });
});
router.get("/admin-only", authenticateUser, requireAdmin, (req, res) => {
  return res.json({ message: "Welcome, admin" });
});

router.post("/upload/local", upload.single("file"), uploadLocalFile);

router.patch(
  "/profile/photo",
  authenticateUser,
  upload.single("file"),
  updateProfilePhoto,
);

router.post("/upload/multiple", upload.array("files", 5), uploadMultipleFiles);

router.post("/credit-card", authenticateUser, addCreditCard);
router.get("/credit-card", authenticateUser, getCard);
export default router;
