"use strict";

const AccessService = require("../services/access.service");
const db = require("../models");
const MemberRole = db.MemberRole;
const Role = db.Role;

/**
 * Middleware xác th?c JWT token
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        code: "4001",
        message: "Access token không du?c cung c?p",
        status: "error",
      });
    }

    const decoded = AccessService.verifyAccessToken(token);

    if (!decoded) {
      return res.status(401).json({
        code: "4002",
        message: "Access token không h?p l? ho?c dã h?t h?n",
        status: "error",
      });
    }

    const memberRoles = await MemberRole.findAll({
      where: { member_id: decoded.memberId },
      include: [
        {
          model: Role,
          as: "role",
          attributes: ["name"],
        },
      ],
    });

    const roles = memberRoles
      .map((item) => (item.role?.name || "").trim().toLowerCase())
      .filter(Boolean);

    req.user = {
      memberId: decoded.memberId,
      email: decoded.email,
      roles,
    };

    next();
  } catch (error) {
    console.error("Authentication middleware error:", error);
    return res.status(401).json({
      code: "4002",
      message: "Authentication failed",
      status: "error",
    });
  }
};

/**
 * Middleware ki?m tra role
 */
const authorize = (...allowedRoles) => {
  const normalizedAllowedRoles = allowedRoles.map((role) =>
    role.trim().toLowerCase()
  );

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        code: "4001",
        message: "Unauthorized",
        status: "error",
      });
    }

    const userRoles = req.user.roles || [];
    const hasPermission = normalizedAllowedRoles.some((role) =>
      userRoles.includes(role)
    );

    if (!hasPermission) {
      return res.status(403).json({
        code: "4003",
        message: "B?n không có quy?n th?c hi?n ch?c nang này",
        status: "error",
      });
    }

    next();
  };
};

module.exports = {
  authenticate,
  authorize,
};
