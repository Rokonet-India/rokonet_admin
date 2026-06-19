"use client";

import React from "react";
import CrudManager from "@/components/crud/CrudManager";
import { doctorConfig } from "@/config/crudConfigs";

export default function DoctorCrud() {
  return <CrudManager config={doctorConfig} />;
}
