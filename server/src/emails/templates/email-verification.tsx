import * as React from 'react'
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from '@react-email/components'
import { EmailVerificationPayload } from '../types'

export const EmailVerification: React.FC<EmailVerificationPayload> = ({
  payload: { name, link },
}) => {
  return (
    <Html>
      <Head />
      <Preview>E-mail Verification</Preview>
      <Body style={main}>
        <Container style={container}>
          <Img
            src='https://mongez.s3.eu-north-1.amazonaws.com/branding/Mongez-brand-logo.jpg'
            width='80'
            height='50'
            alt='mongez-logo'
            style={logo}
          />
          <Heading style={heading}>Verify Your E-mail Address</Heading>
          <Text style={paragraph}>
            Hey {name} <br />
            Thank you for signing up for our service! <br />
            Before we can get started, we need to verify your email address.{' '}
            <br />
            Please click the link below to confirm your email address:
          </Text>
          <Section style={buttonContainer}>
            <Button style={button} href={link}>
              click here to verify your email
            </Button>
          </Section>
          <Text style={paragraph}>
            If you did not make this request then please ignore this email.{' '}
          </Text>
          <Hr style={hr} />
          <Link href='https://www.mongez.ae' style={reportLink}>
            Mongez
          </Link>
        </Container>
      </Body>
    </Html>
  )
}

const logo = {
  width: 80,
  height: 50,
}

const main = {
  backgroundColor: '#ffffff',
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif',
}

const container = {
  margin: '0 auto',
  padding: '20px 0 48px',
  maxWidth: '560px',
}

const heading = {
  fontSize: '24px',
  letterSpacing: '-0.5px',
  lineHeight: '1.3',
  fontWeight: '400',
  color: '#484848',
  padding: '17px 0 0',
  textAlign: 'center' as const,
}

const paragraph = {
  margin: '0 0 15px',
  fontSize: '15px',
  lineHeight: '1.6',
  color: '#3c4149',
  padding: '15px 0',
  textAlign: 'center' as const,
}

const buttonContainer = {
  padding: '20px 0 20px',
}

const button = {
  backgroundColor: '#111827',
  borderRadius: '3px',
  fontWeight: '600',
  color: '#f1f5f9',
  fontSize: '15px',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'block',
  padding: '11px 23px',
}

const reportLink = {
  fontSize: '14px',
  color: '#b4becc',
}

const hr = {
  borderColor: '#dfe1e4',
  margin: '42px 0 26px',
}
