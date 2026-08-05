import { Metadata } from 'next'
import React from 'react'

export const metadata: Metadata = {
  title       : 'Privacy Policy',
  description : 'Privacy Policy for Monitoring Form',
}

export default function PrivacyPolicyPage() {
  return (
    <main className="h-fit grow py-12">
      <div className="max-w-3xl mx-auto px-6 lg:px-8 flex flex-col gap-6 text-sm text-foreground/90 bg-white p-8 rounded-xl border shadow-sm">
        <h1 className="text-3xl font-bold text-navy">Privacy Policy for Monitoring Form</h1>
        
        <p className="font-medium text-muted-foreground"><strong>Last updated: August 5, 2026</strong></p>
        
        <p>At <strong>Monitoring Form</strong>, we take your privacy seriously. This Privacy Policy outlines the information we collect and how we use it.</p>
        
        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-navy">1. Information We Collect</h3>
          <p>When you sign in to Monitoring Form using <strong>Google Login</strong>, we collect the following information:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Your <strong>email address</strong> associated with your Google account</li>
          </ul>
          <p>We <strong>do not</strong> collect your name, profile picture, contacts, or any other personal information.</p>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-navy">2. How We Use Your Information</h3>
          <p>We use your email address for the following purposes:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>To identify and authenticate you securely</li>
            <li>To associate your account and data within the Monitoring Form application</li>
          </ul>
          <p>We do <strong>not</strong> share your email address with third parties.</p>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-navy">3. Data Storage</h3>
          <p>All data is stored securely and used solely for providing the Monitoring Form service. We implement standard security measures to protect your information.</p>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-navy">4. Third-Party Services</h3>
          <p>We use <strong>Google OAuth</strong> to allow users to log in securely. By using Google sign-in, you are also subject to Google&apos;s <a href="https://policies.google.com/privacy"
className="text-blue-600 hover:underline"
target="_blank"
rel="noopener noreferrer"
                                                                                                                                                    >Privacy Policy</a>.</p>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-navy">5. Your Consent</h3>
          <p>By using Monitoring Form, you consent to this privacy policy.</p>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-navy">6. Changes to This Policy</h3>
          <p>We may update this Privacy Policy from time to time. When we do, we will update the date at the top of this page.</p>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-navy">7. Contact</h3>
          <p>If you have any questions about this Privacy Policy, please contact us at:</p>
          <p>📧 ianfebi01@gmail.com</p>
        </div>
      </div>
    </main>
  )
}
