"use client";

import { getInitials } from "@/lib/initials";
import { getAdminProfileImageUrl } from "@/services/adminProfileApi";
import Image from "next/image";
import React, { useState } from "react";

interface UserAvatarProps {
  name: string;
  profilePicture?: string | null;
  /** Already-resolved image URL (skips profilePicture resolution). */
  src?: string | null;
  size?: number;
  className?: string;
}

export default function UserAvatar({
  name,
  profilePicture,
  src,
  size = 44,
  className = "",
}: UserAvatarProps) {
  const imageUrl = src !== undefined ? src : getAdminProfileImageUrl(profilePicture);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const textSize =
    size >= 80 ? "text-xl" : size >= 44 ? "text-sm" : "text-[11px]";

  if (imageUrl && failedUrl !== imageUrl) {
    return (
      <Image
        width={size}
        height={size}
        src={imageUrl}
        alt=""
        unoptimized
        onError={() => setFailedUrl(imageUrl)}
        className={`shrink-0 rounded-full bg-slate-100 object-cover dark:bg-white/5 ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-violet-100 font-semibold text-violet-700 dark:bg-violet-500/15 dark:text-violet-300 ${textSize} ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {getInitials(name)}
    </div>
  );
}
