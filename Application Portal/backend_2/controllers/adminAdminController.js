import AuditLogs from "../models/AuditLogs.js";
import User from "../models/User.js";
import mongoose from "mongoose";

// Get all admins
export const getAllAdmins = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = "",
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query;

    // Build query for admin users (including both admin and super-admin) for support as well
    const query = {
      $or: [{ role: "admin" }, { role: "super-admin" }, { role: "support" }],
    };

    // Add search filter
    if (search && search.trim()) {
      const searchRegex = { $regex: search.trim(), $options: "i" };
      query.$and = [
        {
          $or: [{ role: "admin" }, { role: "super-admin" }, { role: "support" }],
        },
        {
          $or: [
            { firstName: searchRegex },
            { lastName: searchRegex },
            { email: searchRegex },
          ],
        },
      ];
      // Remove the original $or to avoid conflict
      delete query.$or;
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === "desc" ? -1 : 1;

    // Execute query
    const admins = await User.find(query)
      .select("-password")
      .sort(sort)
      .limit(Number.parseInt(limit))
      .skip((Number.parseInt(page) - 1) * Number.parseInt(limit))
      .lean();

    const total = await User.countDocuments(query);

    // Format admin data
    const formattedAdmins = admins.map((admin) => ({
      _id: admin._id,
      firstName: admin.firstName || "",
      lastName: admin.lastName || "",
      email: admin.email || "",
      role: admin.role || "admin",
      phone: admin.phone || "",
      bio: admin.bio || "",
      createdAt: admin.createdAt,
      updatedAt: admin.updatedAt,
    }));

    res.status(200).json({
      success: true,
      admins: formattedAdmins,
      pagination: {
        currentPage: Number.parseInt(page),
        totalPages: Math.ceil(total / Number.parseInt(limit)),
        totalAdmins: total,
        hasNext:
          Number.parseInt(page) < Math.ceil(total / Number.parseInt(limit)),
        hasPrev: Number.parseInt(page) > 1,
      },
    });
  } catch (error) {
    console.error("Get all admins error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve admins",
      error: error.message,
    });
  }
};

// Get admin by ID
export const getAdminById = async (req, res) => {
  try {
    const { adminId } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(adminId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid admin ID format",
      });
    }

    const admin = await User.findOne({
      _id: adminId,
      $or: [{ role: "admin" }, { role: "super-admin" }, { role: "support" }],
    })
      .select("-password")
      .lean();

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }

    res.status(200).json({
      success: true,
      admin: {
        ...admin,
        role: admin.role || "admin",
      },
    });
  } catch (error) {
    console.error("Get admin by ID error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve admin",
      error: error.message,
    });
  }
};

// Create new admin
export const createAdmin = async (req, res) => {
  try {
    const { firstName, lastName, email, password, role = "admin" } = req.body;

    // Only allow super-admin to create admins
    if (req.user.role !== "super-admin") {
      return res.status(403).json({
        success: false,
        message: "Only super-admins can create new admins",
      });
    }

    // Validate required fields
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email });
    if (existingAdmin) {
      return res.status(400).json({
        success: false,
        message: "Admin with this email already exists",
      });
    }

    // Validate role
    const validRoles = ["admin", "super-admin"];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role. Must be one of: " + validRoles.join(", "),
      });
    }

    // Create admin
    const admin = await User.create({
      firstName,
      lastName,
      email,
      password,
      role,
    });

    res.status(201).json({
      success: true,
      message: "Admin created successfully",
      admin: {
        _id: admin._id,
        firstName: admin.firstName,
        lastName: admin.lastName,
        email: admin.email,
        role: admin.role,
        createdAt: admin.createdAt,
      },
    });
  } catch (error) {
    console.error("Create admin error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create admin",
      error: error.message,
    });
  }
};

// Update admin
export const updateAdmin = async (req, res) => {
  try {
    const { adminId } = req.params;
    const updateData = { ...req.body };

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(adminId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid admin ID format",
      });
    }

    // Remove sensitive fields
    delete updateData.password;
    delete updateData._id;
    delete updateData.role; // Role should be updated via separate endpoint

    const admin = await User.findOneAndUpdate(
      {
        _id: adminId,
        $or: [{ role: "admin" }, { role: "super-admin" }],
      },
      updateData,
      {
        new: true,
        runValidators: true,
      }
    )
      .select("-password")
      .lean();

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Admin updated successfully",
      admin: {
        ...admin,
        role: admin.role || "admin",
      },
    });
  } catch (error) {
    console.error("Update admin error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update admin",
      error: error.message,
    });
  }
};

// Delete admin
export const deleteAdmin = async (req, res) => {
  try {
    const { adminId } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(adminId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid admin ID format",
      });
    }

    // Prevent self-deletion
    if (req.user._id.toString() === adminId) {
      return res.status(403).json({
        success: false,
        message: "Cannot delete your own account",
      });
    }

    const admin = await User.findOneAndDelete({
      _id: adminId,
      $or: [{ role: "admin" }, { role: "support" }, { role: "super-admin" }],
    });

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Admin deleted successfully",
    });
  } catch (error) {
    console.error("Delete admin error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete admin",
      error: error.message,
    });
  }
};

// Update admin role
export const updateAdminRole = async (req, res) => {
  try {
    const { adminId } = req.params;
    const { role } = req.body;

    // Only allow super-admin to update roles
    if (req.user.role !== "super-admin") {
      return res.status(403).json({
        success: false,
        message: "Only super-admins can update admin roles",
      });
    }

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(adminId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid admin ID format",
      });
    }

    const validRoles = ["admin", "super-admin"];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role. Must be one of: " + validRoles.join(", "),
      });
    }

    // Prevent self-role change
    if (req.user._id.toString() === adminId) {
      return res.status(403).json({
        success: false,
        message: "Cannot change your own role",
      });
    }

    const admin = await User.findOneAndUpdate(
      {
        _id: adminId,
        $or: [{ role: "admin" }, { role: "super-admin" }],
      },
      { role },
      { new: true }
    )
      .select("-password")
      .lean();

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Admin role updated successfully",
      admin: {
        ...admin,
        role: admin.role || "admin",
      },
    });
  } catch (error) {
    console.error("Update admin role error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update admin role",
      error: error.message,
    });
  }
};


export const createSupportAccount = async (req, res) => {
  try {
    // Only allow super-admin to create support accounts
    if (req.user.role !== "super-admin") {
      return res.status(403).json({
        success: false,
        message: "Only super-admins can create support accounts",
      });
    }

    const { firstName, lastName, email, password } = req.body;

    // Validate required fields
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User with this email already exists",
      });
    }

    // Create support account
    const supportUser = await User.create({
      firstName,
      lastName,
      email,
      password,
      role: "support",
    });

    // Log action in audit trail
    // await logAuditTrail(req.user.id, 'create_support_account', { supportUserId: supportUser._id });

    res.status(201).json({
      success: true,
      message: "Support account created successfully",
      support: {
        _id: supportUser._id,
        firstName: supportUser.firstName,
        lastName: supportUser.lastName,
        email: supportUser.email,
        role: supportUser.role,
        createdAt: supportUser.createdAt,
      },
    });
  } catch (error) {
    console.error("Create support account error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create support account",
      error: error.message,
    });
  }
};

// Update admin or support account
export const updateSupportAccount = async (req, res) => {
  try {
    const { supportId } = req.params;
    const updateData = { ...req.body };

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(supportId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID format",
      });
    }

    // Remove sensitive fields
    delete updateData.password;
    delete updateData._id;
    delete updateData.role; // Role should be updated via separate endpoint

    const user = await User.findOneAndUpdate(
      {
        _id: supportId,
        $or: [{ role: "admin" }, { role: "super-admin" }, { role: "support" }],
      },
      updateData,
      {
        new: true,
        runValidators: true,
      },
    )
      .select("-password")
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Log action in audit trail
    // await logAuditTrail(req.user.id, 'update_admin_support', { supportId, updateData });

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      support: {
        ...user,
        role: user.role || "user",
      },
    });
  } catch (error) {
    console.error("Update admin/support error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update user",
      error: error.message,
    });
  }
};

// Delete admin or support account
export const deleteSupportAccount = async (req, res) => {
  try {
    const { supportId } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(supportId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID format",
      });
    }

    // Prevent self-deletion
    if (req.user._id.toString() === supportId) {
      return res.status(403).json({
        success: false,
        message: "Cannot delete your own account",
      });
    }

    const user = await User.findOneAndDelete({
      _id: supportId,
      $or: [{ role: "admin" }, { role: "super-admin" }, { role: "support" }],
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Log action in audit trail
    // await logAuditTrail(req.user.id, 'delete_admin_support', { supportId });

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("Delete admin/support error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete user",
      error: error.message,
    });
  }
};



export const getSupportAccounts = async (req, res) => {
  try {
    // Only allow super-admin or admin to view support accounts
    if (!["super-admin", "admin"].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Only admins and super-admins can view support accounts",
      });
    }

    // Fetch all support accounts
    const supportAccounts = await User.find({ role: "support" })
      .select("-password")
      .lean();

    // Log action in audit trail
    // await logAuditTrail(req.user.id, 'get_support_accounts', { totalRecords: supportAccounts.length });

    res.status(200).json({
      success: true,
      supportAccounts: supportAccounts,
      totalSupportAccounts: supportAccounts.length,
    });
  } catch (error) {
    console.error("Get support accounts error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve support accounts",
      error: error.message,
    });
  }
};

// Get support account by ID
export const getSupportAccountById = async (req, res) => {
  try {
    // Only allow super-admin or admin to view support accounts
    if (!["super-admin", "admin"].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Only admins and super-admins can view support accounts",
      });
    }

    const { supportId } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(supportId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid support account ID format",
      });
    }



    const supportAccount = await User.findOne({
      _id: supportId,
      role: "support",
    })
      .select("-password")
      .lean();

    if (!supportAccount) {
      return res.status(404).json({
        success: false,
        message: "Support account not found",
      });
    }

    // Log action in audit trail
    // await logAuditTrail(req.user.id, 'get_support_account_by_id', { supportId });

    res.status(200).json({
      success: true,
      supportAccount: {
        ...supportAccount,
        role: supportAccount.role || "support",
      },
    });
  } catch (error) {
    console.error("Get support account by ID error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve support account",
      error: error.message,
    });
  }
};

export const getAuditLogs = async (req, res) => {
  try {

    const auditLogs = await AuditLogs.find().sort({ createdAt: -1 }).lean();

    res.status(200).json({
      success: true,
      auditLogs: auditLogs,
      totalAuditLogs: auditLogs.length,
    });
  } catch (error) {
    console.error("Get audit logs error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve audit logs",
      error: error.message,
    });
  }
}
