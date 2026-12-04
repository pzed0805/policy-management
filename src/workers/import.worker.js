import { parentPort, workerData } from "worker_threads";
import mongoose from "mongoose";
import XLSX from "xlsx";
import fs from "fs/promises";

import Agent from "../models/agent.model.js";
import User from "../models/user.model.js";
import UserAccount from "../models/userAccount.model.js";
import LOB from "../models/lob.model.js";
import Carrier from "../models/carrier.model.js";
import Policy from "../models/policy.model.js";

const getDate = (value) => {
    if (!value) return null;

    const date = new Date(value);

    return isNaN(date.getTime()) ? null : date;
};

const importData = async () => {
    try {
        await mongoose.connect(workerData.mongoUri);

        const workbook = XLSX.readFile(workerData.filePath, {
            cellDates: true
        });

        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet, {
            defval: ""
        });

        if (!rows.length) {
            throw new Error("Uploaded file is empty");
        }

        const agents = new Map();
        const users = new Map();
        const accounts = new Map();
        const categories = new Map();
        const carriers = new Map();

        let insertedPolicies = 0;

        for (const row of rows) {
            const agentName = String(row.agent || "").trim();
            const firstname = String(row.firstname || "").trim();
            const phone = String(row.phone || "").trim();
            const email = String(row.email || "").trim();
            const accountName = String(row.account_name || "").trim();
            const categoryName = String(row.category_name || "").trim();
            const companyName = String(row.company_name || "").trim();
            const policyNumber = String(row.policy_number || "").trim();

            if (!firstname || !policyNumber) {
                continue;
            }

            let agent = agents.get(agentName);

            if (!agent) {
                agent = await Agent.findOneAndUpdate(
                    { agent_name: agentName },
                    { $set: { agent_name: agentName } },
                    { upsert: true, new: true }
                );

                agents.set(agentName, agent);
            }

            const userKey = `${firstname}_${phone}`;

            let user = users.get(userKey);

            if (!user) {
                user = await User.findOneAndUpdate(
                    {
                        firstname,
                        phone_number: phone
                    },
                    {
                        $set: {
                            firstname,
                            dob: getDate(row.dob),
                            address: row.address,
                            phone_number: phone,
                            state: row.state,
                            zip_code: String(row.zip || ""),
                            email,
                            gender: row.gender,
                            userType: row.userType
                        }
                    },
                    { upsert: true, new: true }
                );

                users.set(userKey, user);
            }

            const accountKey = `${accountName}_${user._id}`;

            if (accountName && !accounts.has(accountKey)) {
                const account = await UserAccount.findOneAndUpdate(
                    {
                        account_name: accountName,
                        user_id: user._id
                    },
                    {
                        $set: {
                            account_name: accountName,
                            user_id: user._id
                        }
                    },
                    { upsert: true, new: true }
                );

                accounts.set(accountKey, account);
            }

            let category = categories.get(categoryName);

            if (!category && categoryName) {
                category = await LOB.findOneAndUpdate(
                    { category_name: categoryName },
                    { $set: { category_name: categoryName } },
                    { upsert: true, new: true }
                );

                categories.set(categoryName, category);
            }

            let carrier = carriers.get(companyName);

            if (!carrier && companyName) {
                carrier = await Carrier.findOneAndUpdate(
                    { company_name: companyName },
                    { $set: { company_name: companyName } },
                    { upsert: true, new: true }
                );

                carriers.set(companyName, carrier);
            }

            await Policy.findOneAndUpdate(
                { policy_number: policyNumber },
                {
                    $set: {
                        policy_number: policyNumber,
                        policy_start_date: getDate(row.policy_start_date),
                        policy_end_date: getDate(row.policy_end_date),
                        policy_category_id: category?._id,
                        company_id: carrier?._id,
                        user_id: user._id
                    }
                },
                { upsert: true, new: true }
            );

            insertedPolicies++;
        }

        parentPort.postMessage({
            success: true,
            message: "File imported successfully",
            totalRecords: rows.length,
            policiesProcessed: insertedPolicies
        });
    } catch (error) {
        parentPort.postMessage({
            success: false,
            message: error.message
        });
    } finally {
        await mongoose.disconnect();
        await fs.unlink(workerData.filePath).catch(() => {});
    }
};

importData();