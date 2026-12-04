import schedule from "node-schedule";
import ScheduledMessage from "../models/scheduledMessage.model.js";

export const scheduleMessage = async (req, res) => {
    try {
        const { message, day, time } = req.body;

        if (!message || !day || !time) {
            return res.status(400).json({
                success: false,
                message: "Message, day and time are required"
            });
        }

        if (
            !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
            !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid day or time format. Use YYYY-MM-DD and HH:mm"
            });
        }

        const scheduledAt = new Date(`${day}T${time}:00`);

        if (
            isNaN(scheduledAt.getTime()) ||
            scheduledAt.toISOString().slice(0, 10) !== day ||
            scheduledAt <= new Date()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid future date and time"
            });
        }

        schedule.scheduleJob(scheduledAt, async () => {
            try {
                await ScheduledMessage.create({
                    message,
                    scheduled_at: scheduledAt
                });

                console.log("Scheduled message inserted successfully");
            } catch (error) {
                console.error("Scheduled message insertion failed:", error.message);
            }
        });

        return res.status(202).json({
            success: true,
            message: "Message scheduled successfully",
            scheduled_at: scheduledAt
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};