import EditQuestion from "@/features/question/components/editQuestion";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Edit Question | Undoubt",
};

export default function EditQuestionPage() {
  return <EditQuestion />;
}
