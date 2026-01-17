import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Encyclopedia() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>総合図鑑</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">猿の種類や獲得したアイテムの図鑑です。</p>
        </CardContent>
      </Card>
    </div>
  );
}
