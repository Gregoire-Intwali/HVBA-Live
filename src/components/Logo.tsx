import logo from "@/assets/hvba-logo.png";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function Logo({ className = "", size = "md" }: LogoProps) {
  const sizeClasses = {
    sm: "h-8 w-auto",
    md: "h-12 w-auto",
    lg: "h-16 w-auto"
  };

  return (
    <img 
      src={logo} 
      alt="HVBA Live Logo" 
      className={`${sizeClasses[size]} ${className}`} 
    />
  );
}