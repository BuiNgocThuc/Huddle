export const authMe = async (req, res) => {
    try {
        const user = req.user;

        return res.status(200).json({
            user,
        })
    } catch (e) {
        console.error("Error logging in", e);
        return res.status(500).json({
            message: "Internal Server Error" + e.message,
        })
    }
}