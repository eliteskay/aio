"use client"

import React, { useMemo } from "react"
import DOMPurify from "dompurify"
import { Mail } from "lucide-react"
import { useTranslations, useLocale } from 'next-intl'
import { motion } from "motion/react"
import { useTempMail } from "@/hooks/use-temp-mail"
import { EmailGenerator } from "./components/email-generator"
import { MessageList } from "./components/message-list"
import { MessageViewer } from "./components/message-viewer"

export default function TempMailPage() {
  const t = useTranslations('tempMail');
  const locale = useLocale();
  
  const {
    domains,
    selectedDomain,
    username,
    email,
    messages,
    selectedMessage,
    loading,
    copied,
    handleUsernameChange,
    handleDomainChange,
    handleSelectMessage,
    handleDeleteMessage,
    handleDeleteAll,
    handleCopyEmail,
    generateNewEmail,
    loadMessages,
  } = useTempMail()

  const sanitizedContent = useMemo(() => {
    if (!selectedMessage) return null
    
    return {
      subject: DOMPurify.sanitize(selectedMessage.subject || '', { ALLOWED_TAGS: [] }),
      fromAddress: DOMPurify.sanitize(selectedMessage.fromAddress, { ALLOWED_TAGS: [] }),
      toAddress: DOMPurify.sanitize(selectedMessage.toAddress, { ALLOWED_TAGS: [] }),
      contentHtml: selectedMessage.contentHtml 
        ? DOMPurify.sanitize(selectedMessage.contentHtml, {
            ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'a', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'code', 'pre', 'span', 'div', 'img'],
            ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'class'],
            ALLOW_DATA_ATTR: false,
          })
        : null,
      content: selectedMessage.content
    }
  }, [selectedMessage])

  return (
    <div className="mx-auto max-w-6xl w-full space-y-6">
      <motion.section 
        className="space-y-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="flex items-center gap-4">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Mail className="size-8" />
          </div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight">{t('title')}</h1>
          </div>
        </div>
      </motion.section>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <EmailGenerator
          username={username}
          selectedDomain={selectedDomain}
          email={email}
          domains={domains}
          messageCount={messages.length}
          loading={loading}
          copied={copied}
          onUsernameChange={handleUsernameChange}
          onDomainChange={handleDomainChange}
          onCopyEmail={handleCopyEmail}
          onGenerateNew={() => generateNewEmail(selectedDomain)}
          onRefresh={loadMessages}
          onDeleteAll={() => handleDeleteAll(t('deleteAll'))}
          t={t}
        />
      </motion.div>

      <motion.div 
        className="grid gap-6 md:grid-cols-2"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <MessageList
          messages={messages}
          selectedMessageId={selectedMessage?.id ?? null}
          locale={locale}
          onSelectMessage={handleSelectMessage}
          onDeleteMessage={handleDeleteMessage}
          t={t}
        />

        <MessageViewer
          sanitizedContent={sanitizedContent}
          t={t}
        />
      </motion.div>
    </div>
  )
}
