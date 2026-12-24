// Indian mobile number, with an optional +91, 91 or 0 prefix
const MOBILE_PATTERN = /^(?:\+?91|0)?[6-9]\d{9}$/;

export function validateCheckout({ recipientName, contactNumber, roomDetails }) {
  const errors = {};
  if (!recipientName.trim()) errors.recipientName = 'Enter the name of the person receiving the order.';
  if (!MOBILE_PATTERN.test(contactNumber.replace(/[\s()-]/g, ''))) {
    errors.contactNumber = 'Enter a valid 10-digit mobile number.';
  }
  if (!roomDetails.trim()) errors.roomDetails = 'Enter a room, desk or landmark.';
  return errors;
}
