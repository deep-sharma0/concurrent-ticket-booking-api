const { validationResult } = require("express-validator");
const crypto = require("crypto");
const { Resend } = require("resend");
const sequelize = require("../../config/database");
const { Ticket, UserEvent, Event } = require("../../db/models");

const resend = new Resend(process.env.RESEND_API_KEY);
const resendEmail = process.env.RESEND_EMAIL;

const getTickets = (req, res, next) => {
  Ticket.findAll({
    where: {
      user_id: req.id,
    },
  })
    .then((tickets) => {
      res.status(200).json({
        status: "success",
        message: "Tickets data fetched successfully",
        data: tickets,
      });
    })
    .catch((error) => {
      if (!error.statusCode) {
        error.statusCode = 404;
      }
      error.message = "Failed to fetch tickets data";
      next();
    });
};

const createTicket = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(422).json({
      status: "error",
      message: "Invalid data received",
      data: errors.array(),
    });
  }

  const userEmail = resendEmail || req.email;
  const userName = req.name;
  const user_id = req.id;
  const { event_id, seats_reserved, ticket_type } = req.body;

  const ticket_serial = crypto.randomUUID({ disableEntropyCache: true });

  let createdTicket;

  try {
    await sequelize.transaction(async (t) => {

      // 🔒 LOCK EVENT ROW (CRITICAL)
      const event = await Event.findByPk(event_id, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!event) {
        throw new Error("Event not found");
      }

      // calculate price from DB
      const ticket_price =
        ticket_type === "vip"
          ? event.ticket_price_vip * seats_reserved
          : event.ticket_price_regular * seats_reserved;

      // ✅ seat validation INSIDE transaction
      if (event.available_seats === 0) {
        throw new Error("Event is fully booked");
      }

      if (event.available_seats < seats_reserved) {
        throw new Error(
          `Only ${event.available_seats} seats are currently available`
        );
      }

      // 🔒 lock user's existing reservations
      const existingTickets = await Ticket.findAll({
        where: { event_id, user_id },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      const totalSeatsReserved = existingTickets.reduce(
        (sum, ticket) => sum + ticket.seats_reserved,
        0
      );

      if (totalSeatsReserved + seats_reserved > 5) {
        throw new Error("Ticket reservation limit per event exceeded");
      }

      // ✅ ATOMIC SEAT DEDUCTION
      event.available_seats -= seats_reserved;
      await event.save({ transaction: t });

      // create ticket
      createdTicket = await Ticket.create(
        {
          user_id,
          event_id,
          seats_reserved,
          ticket_type,
          ticket_price,
          ticket_serial,
        },
        { transaction: t }
      );

      await UserEvent.create(
        {
          user_id,
          event_id,
        },
        { transaction: t }
      );
    });

    // EMAIL AFTER COMMIT
    await resend.emails.send({
      from: "onboarding@resend.dev",
      to: userEmail,
      subject: "Ticket Reserved",
      html: `<p>Congrats, ${userName}, you've reserved a ticket!</p>`,
    });

    return res.status(200).json({
      status: "success",
      message: "Ticket created successfully",
      data: createdTicket,
    });

  } catch (error) {
    return res.status(409).json({
      status: "error",
      message: error.message || "Ticket reservation failed",
    });
  }
};

const getTicketById = (req, res, next) => {
  const ticketId = req.params.ticketId;

  Ticket.findByPk(ticketId).then((ticket) => {
    if (!ticket) {
      res.status(404).json({
        status: "success",
        message: "No tickets found",
        data: [],
      });
    }
    res.status(404).json({
      status: "success",
      message: "Ticket data fetched successfully",
      data: ticket,
    });
  });
};

const verifyTicket = (req, res, next) => {
  const ticketSerial = req.body.ticket_serial;

  Ticket.findAll({
    where: { ticket_serial: ticketSerial },
  })
    .then((ticket) => {
      res.status(200).json({
        status: "success",
        message: "Ticket is valid",
        data: ticket,
      });
    })
    .catch((error) => {
      if (!error.statusCode) {
        error.statusCode = 422;
      }
      error.message = "Ticket is invalid, cross check serial and try again.";
      next(error);
    });
};

module.exports = {
  createTicket,
  getTicketById,
  getTickets,
  verifyTicket,
};
