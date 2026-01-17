import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function History() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>タイピング記録</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">過去のタイピング記録がここに表示されます。</p>
        </CardContent>
      </Card>
    </div>
  );
}
