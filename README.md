# eliteskay.dev

A personal portfolio website with a collection of built-in web tools, built with Next.js 16 and full TypeScript support.

The project primarily serves as a personal landing page and developer portfolio, while also providing a set of practical utilities integrated into a single platform.

------------------------------------------------------------------------

## Overview

**eliteskay.dev** is a personal web platform that combines a portfolio-style website with a suite of useful web tools.  
The project focuses on modern architecture, performance, and clean user experience while showcasing technical capabilities and experimentation.

### Core Features

- Personal portfolio / landing page
- Integrated web utilities
- Multilingual interface (English and Russian)
- Automatic dark/light theme switching with system preference support
- Interactive 3D model on the homepage
- Fully responsive design
- Modern stack based on Next.js and TypeScript

------------------------------------------------------------------------

## Tools

### YouTube Downloader

Download YouTube content in multiple formats and available qualities.

**Features**

-   Download audio (MP3) or video (MP4)
-   Select any available quality from 360p up to 4K
-   Automatic merging of video and audio streams
-   Streaming processing for faster downloads
-   Proxy support via environment configuration
-   Implemented using yt-dlp with FFmpeg processing

------------------------------------------------------------------------

### Music Downloader

Download music using a third-party API.

**Features**

-   Track and content search
-   Navigation through releases and discography
-   Metadata and cover display
-   Download progress indicator

------------------------------------------------------------------------

### Temp Mail

Temporary email service with a built-in SMTP server.

**Features**

-   Temporary email address generation
-   Real-time email receiving
-   HTML message viewing
-   Delete individual messages or clear inbox
-   Multiple domain support
-   Custom Node.js SMTP server
-   Protection against common web vulnerabilities, including XSS attacks

------------------------------------------------------------------------

### StackBlitz Generator

Automated StackBlitz account generation system.

**Features**

-   Automatic registration with captcha solving (2captcha)
-   Support for verified and unverified accounts
-   Pool of pre-generated accounts for instant access
-   Automatic email confirmation through Temp Mail
-   Background worker maintaining account availability
-   Rate-limit protection with cooldown mechanisms

------------------------------------------------------------------------

## Technology Stack

### Frontend

-   **Next.js 16** --- React framework with App Router
-   **TypeScript** --- static typing
-   **Tailwind CSS** --- styling system
-   **Motion (Framer Motion)** --- animations
-   **React Three Fiber** --- 3D graphics
-   **next-intl** --- internationalization
-   **next-themes** --- theme management

### Backend

-   **Next.js Server Actions** --- server logic
-   **Prisma** --- database ORM
-   **yt-dlp** --- media downloading
-   **FFmpeg** --- media processing
-   **smtp-server** --- email infrastructure
-   **undici** --- HTTP client

### UI Components

-   **shadcn/ui** --- component system
-   **Lucide React** --- icons

------------------------------------------------------------------------

## License

This project is distributed under the AGPLv3 license.

If you use this code to provide network-based services, you must make
the source code available to users of those services.

See the LICENSE file for details.

------------------------------------------------------------------------

## Contact

-   Email: eliteskay.ru@gmail.com
-   GitHub: https://github.com/eliteskay
