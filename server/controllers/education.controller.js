const expressAsyncHandler = require("express-async-handler");
const Education = require("../model/Education");
const { checkEmpty } = require("../utils/checkEmpty");
const { logActivity } = require("../utils/auditLogger");

exports.GetAllEducation = expressAsyncHandler(async (req, res) => {
    const result = await Education.find().sort({ updatedAt: -1, createdAt: -1 });
    res.status(200).json({ message: "Education Fetch Success", result });
});

exports.AddEducation = expressAsyncHandler(async (req, res) => {
    const { degree, stream, year, institute, college = "", grade = "", location = "", description = "", status = "Completed" } = req.body;
    const { isError, error } = checkEmpty({ degree, stream, year, institute });
    if (isError) {
        return res.status(400).json({ message: "All Fields Required", error });
    }
    const created = await Education.create({
        degree: degree.trim(),
        stream: stream.trim(),
        institute: institute.trim(),
        year: year.trim(),
        college: String(college || "").trim(),
        grade: String(grade || "").trim(),
        location: String(location || "").trim(),
        description: String(description || "").trim(),
        status,
    });
    await logActivity({
        action: "Education Added",
        category: "education",
        details: `Added "${created.degree}" at ${created.institute}`,
        req,
    });
    res.status(200).json({ message: "Education Add Success", result: created });
});

exports.DeleteEducation = expressAsyncHandler(async (req, res) => {
    const { id } = req.params;
    const deleted = await Education.findByIdAndDelete(id);
    if (deleted) {
        await logActivity({
            action: "Education Deleted",
            category: "education",
            details: `Deleted "${deleted.degree}"`,
            status: "warning",
            req,
        });
    }
    res.status(200).json({ message: "Education Delete Success" });
});

exports.UpdateEducation = expressAsyncHandler(async (req, res) => {
    const { id } = req.params;
    const { degree, stream, year, institute, college = "", grade = "", location = "", description = "", status = "Completed" } = req.body;
    const { isError, error } = checkEmpty({ degree, stream, year, institute });
    if (isError) {
        return res.status(400).json({ message: "All Fields Required", error });
    }
    const updated = await Education.findByIdAndUpdate(
        id,
        {
            degree: degree.trim(),
            stream: stream.trim(),
            institute: institute.trim(),
            year: year.trim(),
            college: String(college || "").trim(),
            grade: String(grade || "").trim(),
            location: String(location || "").trim(),
            description: String(description || "").trim(),
            status,
        },
        { new: true }
    );
    await logActivity({
        action: "Education Updated",
        category: "education",
        details: `Updated "${updated?.degree || id}"`,
        req,
    });
    res.status(200).json({ message: "Education Update Success", result: updated });
});
