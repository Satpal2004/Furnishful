import ContactEnquiry from "../models/ContactEnquiry.js";

/*
|--------------------------------------------------------------------------
| CREATE ENQUIRY
|--------------------------------------------------------------------------
*/

export const createContactEnquiry =
  async (req, res) => {
    try {
      const user = req.user;

      if (!user) {
        return res.status(401).json({
          message:
            "Authentication required.",
        });
      }

      const {
        phone,
        enquiry,
        message,
      } = req.body;

      if (!enquiry || !message?.trim()) {
        return res.status(400).json({
          message:
            "Enquiry type and message are required.",
        });
      }

      const contact =
        await ContactEnquiry.create({
          user: user._id,

          /*
           * Take name/email from authenticated
           * user instead of trusting the frontend.
           */

          name: user.name,

          email: user.email,

          phone:
            phone?.trim() ||
            user.phone ||
            "",

          enquiry,

          message: message.trim(),
        });

      return res.status(201).json({
        message:
          "Your enquiry has been sent successfully.",
        enquiry: contact,
      });
    } catch (error) {
      console.error(
        "Create contact enquiry error:",
        error
      );

      return res.status(500).json({
        message:
          "Failed to send enquiry.",
      });
    }
  };

/*
|--------------------------------------------------------------------------
| ADMIN - GET ALL ENQUIRIES
|--------------------------------------------------------------------------
*/

export const getAllContactEnquiries =
  async (req, res) => {
    try {
      const enquiries =
        await ContactEnquiry.find()
          .populate(
            "user",
            "name email phone"
          )
          .sort({
            createdAt: -1,
          });

      return res.status(200).json({
        enquiries,
      });
    } catch (error) {
      console.error(
        "Get contact enquiries error:",
        error
      );

      return res.status(500).json({
        message:
          "Failed to fetch enquiries.",
      });
    }
  };

/*
|--------------------------------------------------------------------------
| ADMIN - UPDATE STATUS / NOTE
|--------------------------------------------------------------------------
*/

export const updateContactEnquiry =
  async (req, res) => {
    try {
      const { id } = req.params;

      const {
        status,
        adminNote,
      } = req.body;

      const allowedStatuses = [
        "New",
        "Read",
        "Replied",
        "Closed",
      ];

      if (
        status &&
        !allowedStatuses.includes(status)
      ) {
        return res.status(400).json({
          message:
            "Invalid enquiry status.",
        });
      }

      const enquiry =
        await ContactEnquiry.findByIdAndUpdate(
          id,
          {
            ...(status && { status }),
            ...(adminNote !== undefined && {
              adminNote,
            }),
          },
          {
            new: true,
            runValidators: true,
          }
        ).populate(
          "user",
          "name email phone"
        );

      if (!enquiry) {
        return res.status(404).json({
          message:
            "Enquiry not found.",
        });
      }

      return res.status(200).json({
        message:
          "Enquiry updated successfully.",
        enquiry,
      });
    } catch (error) {
      console.error(
        "Update contact enquiry error:",
        error
      );

      return res.status(500).json({
        message:
          "Failed to update enquiry.",
      });
    }
  };