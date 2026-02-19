"use server"

import { prisma } from "@/lib/prisma"

export async function getMessagesForAddress(address: string) {
  try {
    const messages = await prisma.message.findMany({
      where: {
        toAddress: address.toLowerCase(),
      },
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        id: true,
        subject: true,
        fromAddress: true,
        createdAt: true,
      },
    })

    return { success: true, messages }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function getMessageById(id: number, address: string) {
  try {
    const message = await prisma.message.findFirst({
      where: {
        id: id,
        toAddress: address.toLowerCase(),
      },
    })

    if (!message) {
      return { success: false, error: 'Message not found' }
    }

    return { success: true, message }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function deleteMessage(id: number, address: string) {
  try {
    const message = await prisma.message.findFirst({
      where: {
        id: id,
        toAddress: address.toLowerCase(),
      },
    })

    if (!message) {
      return { success: false, error: 'Message not found' }
    }

    await prisma.message.delete({
      where: { id: id },
    })

    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function deleteAllMessages(address: string) {
  try {
    await prisma.message.deleteMany({
      where: {
        toAddress: address.toLowerCase(),
      },
    })

    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
