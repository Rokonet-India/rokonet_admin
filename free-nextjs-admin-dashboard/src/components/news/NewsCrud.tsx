"use client";

import React from "react";
import CrudManager from "@/components/crud/CrudManager";
import { newsConfig } from "@/config/crudConfigs";

export default function NewsCrud() {
  return <CrudManager config={newsConfig} />;
}
