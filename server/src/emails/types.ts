export type EmailAttachment = {
  filename: string
  path?: string
  content?: string | Buffer<ArrayBufferLike> | undefined
  contentType?: string
}

export type DataType<T, P> = {
  emails: string | string[]
  subject: string
  template: T
  from?: string
  attachments?: EmailAttachment[]
  payload: P
}

export type EmailVerificationPayload = {
  payload: {
    name: string
    link: string
  }
}

export type PaymentRequestPayload = {
  payload: {
    sender_name: string
    sender_email: string
    recipient_name: string
    service_name: string
    application_code: string
    application_date: string
    total_amount: string
    payment_status: 'Pending' | 'Paid' | 'Failed'
    due_date: string
    payment_link: string
  }
}

export type FollowupReceiptPayload = {
  payload: {
    recipient_name: string
    service_name: string
    application_code: string
    application_date: string
  }
}

export type PaymentConfirmationPayload = {
  payload: {
    recipient_name: string
    service_name: string
    application_code: string
    application_date: string
    total_amount: string
    payment_status: 'Pending' | 'Paid' | 'Failed'
    payment_method?: string
    payment_date?: string
  }
}
