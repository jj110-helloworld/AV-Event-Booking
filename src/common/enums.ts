export enum UserRole {
  Admin = 'Admin',
  Customer = 'Customer',
}

export enum AccountStatus {
  Active = 'Active',
  Disabled = 'Disabled',
}

export enum EventStatus {
  Draft = 'Draft',
  Published = 'Published',
  Ongoing = 'Ongoing',
  Completed = 'Completed',
  Cancelled = 'Cancelled',
}

export enum BookingStatus {
  Pending = 'Pending',
  Confirmed = 'Confirmed',
  Cancelled = 'Cancelled',
  Completed = 'Completed',
}

export enum PaymentMethod {
  EWallet = 'E-Wallet',
  BankTransfer = 'Bank Transfer',
  Card = 'Credit/Debit Card',
}

export enum PaymentStatus {
  Pending = 'Pending',
  Paid = 'Paid',
  Failed = 'Failed',
  Refunded = 'Refunded',
}

export enum IssuedTicketStatus {
  Valid = 'Valid',
  Used = 'Used',
  Cancelled = 'Cancelled',
}
