const expressAsyncHandler = require("express-async-handler")
const { checkEmpty } = require("../utils/checkEmpty")
const cloudinary = require("../utils/cloudinary.config")
const Projects = require("../model/Projects")
const { upload } = require("../utils/upload")
const { IO } = require("../socket/socket")

exports.addProjects = expressAsyncHandler(async (req, res) => {
    try {
        upload(req, res, async err => {
            if (err) {
                return res.status(400).json({ message: "Multer Error", error: err })
            }
            const { technology, desc, name, onlineLink } = req.body
            const { isError, error } = checkEmpty({ name, desc, technology, onlineLink })
            if (isError) {
                return res.status(400).json({ message: "All Fields Required", error })
            }
            let hero = []
            if (req.file) {
                const { secure_url } = await cloudinary.uploader.upload(req.file.path)
                hero = secure_url
            }
            await Projects.create({ name, desc, technology: technology.split(","), hero, onlineLink })
            res.status(200).json({ message: "Project Add Success" })
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Server Error" })
    }
})

exports.deleteProjects = expressAsyncHandler(async (req, res) => {
    const { id } = req.params
    await Projects.findByIdAndDelete(id)
    res.status(200).json({ message: "Project Delete Success" })
})

exports.updateProjects = expressAsyncHandler(async (req, res) => {
    try {
        upload(req, res, async err => {
            if (err) {
                return res.status(400).json({ message: "Multer Error", error: err })
            }
            const { id } = req.params
            const { technology, desc, name, onlineLink, hero } = req.body
            const { isError, error } = checkEmpty({ name, desc, technology, onlineLink })
            if (isError) {
                return res.status(400).json({ message: "All Fields Required", error })
            }

            let updateData = { name, desc, technology: technology.split(","), onlineLink }
            
            if (req.file) {
                const { secure_url } = await cloudinary.uploader.upload(req.file.path)
                updateData.hero = secure_url
            } else if (hero) {
                updateData.hero = hero
            }

            await Projects.findByIdAndUpdate(id, updateData)
            res.status(200).json({ message: "Project Update Success" })
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Server Error" })
    }
})

exports.GetAllProjects = expressAsyncHandler(async (req, res) => {
    const result = await Projects.find()
    res.status(200).json({ message: "Project Fetch Success", result })
})