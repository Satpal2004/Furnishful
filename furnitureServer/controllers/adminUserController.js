import User from "../models/User.js";


// ==========================================
// GET ALL USERS
// ==========================================

export const getUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      users,
    });

  } catch (error) {
    console.error("Get users error:", error);

    res.status(500).json({
      message: "Failed to fetch users.",
    });
  }
};


// ==========================================
// GET SINGLE USER
// ==========================================

export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(
      req.params.id
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    res.status(200).json({
      user,
    });

  } catch (error) {
    console.error("Get user error:", error);

    res.status(500).json({
      message: "Failed to fetch user.",
    });
  }
};


// ==========================================
// UPDATE USER
// ==========================================

export const updateUser = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      address,
      city,
      state,
      pincode,
      status,
      role,
    } = req.body;

    const user = await User.findById(
      req.params.id
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    // Update only supplied fields
    if (name !== undefined) {
      user.name = name;
    }

    if (email !== undefined) {
      user.email = email;
    }

    if (phone !== undefined) {
      user.phone = phone;
    }

    if (address !== undefined) {
      user.address = address;
    }

    if (city !== undefined) {
      user.city = city;
    }

    if (state !== undefined) {
      user.state = state;
    }

    if (pincode !== undefined) {
      user.pincode = pincode;
    }

    if (status !== undefined) {
      user.status = status;
    }

    if (role !== undefined) {
      user.role = role;
    }

    const updatedUser = await user.save();

    res.status(200).json({
      message: "User updated successfully.",
      user: {
        ...updatedUser.toObject(),
        password: undefined,
      },
    });

  } catch (error) {
    console.error("Update user error:", error);

    // Duplicate email
    if (error.code === 11000) {
      return res.status(400).json({
        message: "Email address is already in use.",
      });
    }

    res.status(500).json({
      message: "Failed to update user.",
    });
  }
};


// ==========================================
// DELETE USER
// ==========================================

export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(
      req.params.id
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    // Prevent admin from deleting themselves
    if (
      req.user._id.toString() ===
      user._id.toString()
    ) {
      return res.status(400).json({
        message: "You cannot delete your own admin account.",
      });
    }

    await User.findByIdAndDelete(
      req.params.id
    );

    res.status(200).json({
      message: "User deleted successfully.",
    });

  } catch (error) {
    console.error("Delete user error:", error);

    res.status(500).json({
      message: "Failed to delete user.",
    });
  }
};