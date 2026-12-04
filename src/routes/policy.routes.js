import express from "express";
import multer from "multer";
import path from "path";
import { uploadPolicies, searchPolicies, aggregatePoliciesByUser } from "../controllers/policy.controller.js";

const router = express.Router();

const storage = multer.diskStorage({
    destination: "uploads/",
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const upload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();

        if (extension === ".csv" || extension === ".xlsx") {
            cb(null, true);
        } else {
            cb(new Error("Only CSV and XLSX files are allowed"));
        }
    }
});

router.post("/upload", upload.single("file"), uploadPolicies);
router.get("/search", searchPolicies);
router.get("/aggregation", aggregatePoliciesByUser);
export default router;