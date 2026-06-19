"use client";

import React from "react";
import CrudManager from "@/components/crud/CrudManager";
import { mrConfig } from "@/config/crudConfigs";

export default function MRCrud() {
  return <CrudManager config={mrConfig} />;
}
