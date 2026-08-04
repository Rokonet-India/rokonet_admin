"use client";

import {
  getAdminProfileImageUrl,
  getInitials,
} from "@/services/adminProfileApi";
import Image from "next/image";
import React from "react";

interface UserAvatarProps {
  name: string;
  profilePicture?: string | null;
  size?: number;
  className?: string;
}

export default function UserAvatar({
  name,
  profilePicture,
  size = 44,
  className = "",
}: UserAvatarProps) {
  const imageUrl = getAdminProfileImageUrl(profilePicture);
  const textSize =
    size >= 80 ? "text-xl" : size >= 44 ? "text-sm" : "text-xs";

  if (imageUrl) {
    return (
      <Image
        width={size}
        height={size}
        src={imageUrl}
        alt={name}
        className={`rounded-full object-cover ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <div
      className={`flex items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400 ${textSize} ${className}`}
      style={{ width: size, height: size }}
      aria-label={name}
    >
      {getInitials(name)}
    </div>
  );
}
