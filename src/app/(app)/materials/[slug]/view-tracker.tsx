"use client";

import { useEffect, useRef } from "react";

import { trackMaterialOpenAction } from "@/lib/actions/materials";

export function ViewTracker({ materialId }: { materialId: string }) {
  const tracked = useRef(false);

  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;
    void trackMaterialOpenAction(materialId);
  }, [materialId]);

  return null;
}
