import { changePassword } from './user.service.js'

export const updateMyProfile = async (req, res) => {
  try {
    const result = await updateProfile(req.user.id, req.body)
    res.json(result)
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
}

export const updateMyPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body

    const response = await changePassword(
      req.user.id,
      currentPassword,
      newPassword
    )

    res.json(response)
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
}
