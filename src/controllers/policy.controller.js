import { Worker } from "worker_threads";
import User from "../models/user.model.js";
import Policy from "../models/policy.model.js";
import LOB from "../models/lob.model.js";
import Carrier from "../models/carrier.model.js";

export const uploadPolicies = (req, res) => {
    if (!req.file) {
        return res.status(400).json({
            success: false,
            message: "Please upload a CSV or XLSX file"
        });
    }

    const worker = new Worker(
        new URL("../workers/import.worker.js", import.meta.url),
        {
            workerData: {
                filePath: req.file.path,
                mongoUri: process.env.MONGO_URI
            }
        }
    );

    worker.on("message", (result) => {
        res.status(result.success ? 200 : 500).json(result);
    });

    worker.on("error", (error) => {
        res.status(500).json({
            success: false,
            message: error.message
        });
    });

    worker.on("exit", (code) => {
        if (code !== 0 && !res.headersSent) {
            res.status(500).json({
                success: false,
                message: "Worker stopped unexpectedly"
            });
        }
    });
};



export const searchPolicies = async (req, res) => {
    try {
        const { username } = req.query;

        if (!username) {
            return res.status(400).json({
                success: false,
                message: "Username is required"
            });
        }

        const users = await User.find({
            firstname: {
                $regex: username,
                $options: "i"
            }
        });

        if (!users.length) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const userIds = users.map(user => user._id);

        const policies = await Policy.find({
            user_id: { $in: userIds }
        })
            .populate("policy_category_id")
            .populate("company_id")
            .populate("user_id");

        return res.status(200).json({
            success: true,
            totalUsers: users.length,
            totalPolicies: policies.length,
            data: policies
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};



export const aggregatePoliciesByUser = async (req, res) => {
    try {
        const result = await User.aggregate([
            {
                $lookup: {
                    from: "policies",
                    localField: "_id",
                    foreignField: "user_id",
                    as: "policies"
                }
            },
            {
                $project: {
                    firstname: 1,
                    email: 1,
                    phone_number: 1,
                    totalPolicies: {
                        $size: "$policies"
                    },
                    policies: 1
                }
            },
            {
                $sort: {
                    totalPolicies: -1
                }
            }
        ]);

        return res.status(200).json({
            success: true,
            totalUsers: result.length,
            data: result
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

