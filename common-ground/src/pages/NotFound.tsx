import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";

export function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <h1 className="font-serif text-3xl font-semibold text-bark-olive">
        Off the path
      </h1>
      <p className="max-w-sm text-muted-foreground">
        This part of the land hasn't been mapped. Let's get you back.
      </p>
      <Button asChild>
        <Link to="/dashboard">Back to dashboard</Link>
      </Button>
    </div>
  );
}
