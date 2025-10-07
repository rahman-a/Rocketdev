import React from 'react'
import { Resend } from 'resend'
import { PasswordReset, EmailVerification } from './templates'
import { env } from '@src/config/env'
import { DataType } from './types'

const templates = {
  'password-reset': PasswordReset,
  'email-verification': EmailVerification,
}

export type ITemplate = keyof typeof templates

const resend = new Resend(env.RESEND_API_KEY)

export async function sendEmail({
  emails,
  subject,
  payload,
  template,
  from,
  attachments,
}: DataType<ITemplate, any>) {
  try {
    const { data, error } = await resend.emails.send({
      from: `Demo <${from ?? 'noreplay@Demo.io'}>`,
      to: emails,
      subject,
      react: templates[template]({ payload }) as React.ReactElement,
      attachments,
    })
    console.log('Send Email data:', data)
    if (error) {
      console.log('Send Email error:', error)
      throw new Error(error?.message)
    }
    return data
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(error.message)
    }
  }
}
