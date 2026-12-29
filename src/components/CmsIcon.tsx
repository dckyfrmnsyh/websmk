import React from "react";
import { 
  GraduationCap, 
  BookOpen, 
  Users, 
  Phone, 
  Mail, 
  MapPin, 
  CheckCircle, 
  FileText, 
  Layers, 
  Search, 
  Sparkles, 
  Clock, 
  Award, 
  Monitor, 
  Sprout, 
  TrendingUp, 
  ChevronRight, 
  MessageSquare,
  Building,
  School,
  Calendar,
  Check,
  User,
  Info,
  ExternalLink,
  Briefcase,
  Play,
  Share2,
  ThumbsUp,
  Map
} from "lucide-react";

export const IconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  GraduationCap,
  BookOpen,
  Users,
  Phone,
  Mail,
  MapPin,
  CheckCircle,
  FileText,
  Layers,
  Search,
  Sparkles,
  Clock,
  Award,
  Monitor,
  Sprout,
  TrendingUp,
  ChevronRight,
  MessageSquare,
  Building,
  School,
  Calendar,
  Check,
  User,
  Info,
  ExternalLink,
  Briefcase,
  Play,
  Share2,
  ThumbsUp,
  Map
};

interface CmsIconProps {
  name: string;
  className?: string;
}

export const CmsIcon: React.FC<CmsIconProps> = ({ name, className }) => {
  const IconComponent = IconMap[name] || BookOpen;
  return <IconComponent className={className} />;
};

export default CmsIcon;
