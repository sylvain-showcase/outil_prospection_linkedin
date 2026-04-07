"use client";

import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { SidebarNav } from "./sidebar-nav";

interface MobileSidebarProps {
  tenantSlug: string;
}

export function MobileSidebar({ tenantSlug }: MobileSidebarProps) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-64 p-0">
        <SheetTitle className="px-4 pt-4 pb-2 text-lg font-bold">
          LinkSpection
        </SheetTitle>
        <SidebarNav tenantSlug={tenantSlug} onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}
