"use client";

import {
  AdminDetailField,
  AdminDetailSection,
} from "@/components/common/AdminDetailViewLayout";
import React from "react";

export interface ActivityStats {
  newsViewCount?: number | null;
  newsShareCount?: number | null;
  jobsViewCount?: number | null;
  jobsShareCount?: number | null;
  samplesViewCount?: number | null;
  samplesShareCount?: number | null;
  requirementViewCount?: number | null;
  requirementShareCount?: number | null;
}

function displayCount(value: number | null | undefined) {
  return value ?? 0;
}

export default function ActivityStatsSection({ stats }: { stats: ActivityStats }) {
  return (
    <AdminDetailSection
      title="Activity Statistics"
      iconClass="fa-solid fa-chart-line"
    >
      <AdminDetailField
        label="News View Count"
        value={displayCount(stats.newsViewCount)}
      />
      <AdminDetailField
        label="News Share Count"
        value={displayCount(stats.newsShareCount)}
      />
      <AdminDetailField
        label="Jobs View Count"
        value={displayCount(stats.jobsViewCount)}
      />
      <AdminDetailField
        label="Jobs Share Count"
        value={displayCount(stats.jobsShareCount)}
      />
      <AdminDetailField
        label="Samples View Count"
        value={displayCount(stats.samplesViewCount)}
      />
      <AdminDetailField
        label="Samples Share Count"
        value={displayCount(stats.samplesShareCount)}
      />
      <AdminDetailField
        label="Requirement View Count"
        value={displayCount(stats.requirementViewCount)}
      />
      <AdminDetailField
        label="Requirement Share Count"
        value={displayCount(stats.requirementShareCount)}
      />
    </AdminDetailSection>
  );
}
