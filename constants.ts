import { ArchitectureLayer, TechItem } from './types';

export const INTRO_CONTENT = {
  definition: "Phân tích luồng dữ liệu thời gian thực (Streaming Analytics) là quá trình xử lý, phân tích và trích xuất thông tin có giá trị từ dữ liệu được tạo ra liên tục theo thời gian thực — ví dụ: dữ liệu cảm biến IoT, nhật ký hệ thống, giao dịch tài chính, hoặc tương tác người dùng trên mạng xã hội.",
  difference: "Khác với phân tích dữ liệu truyền thống (xử lý dữ liệu đã lưu trong cơ sở dữ liệu), Streaming Analytics hoạt động ngay khi dữ liệu vừa xuất hiện, giúp doanh nghiệp phản ứng nhanh hơn với các sự kiện.",
  characteristics: [
    { title: "Dữ liệu liên tục", desc: "Dữ liệu đến không ngừng từ nhiều nguồn (IoT, website, thiết bị di động)." },
    { title: "Xử lý thời gian thực", desc: "Phân tích được thực hiện tức thời mà không cần lưu trữ tạm thời lâu dài." },
    { title: "Khả năng mở rộng cao", desc: "Hệ thống phải xử lý hàng triệu sự kiện mỗi giây." },
    { title: "Độ trễ thấp", desc: "Kết quả phải xuất hiện gần như ngay lập tức (milisecond đến vài giây)." }
  ],
  applications: [
    { field: "Tài chính – Ngân hàng", app: "Phát hiện gian lận giao dịch ngay lập tức." },
    { field: "Công nghiệp – IoT", app: "Giám sát máy móc, cảnh báo khi vượt ngưỡng nhiệt độ." },
    { field: "Thương mại điện tử", app: "Phân tích hành vi người dùng để gợi ý sản phẩm phù hợp." },
    { field: "Giao thông thông minh", app: "Phân tích lưu lượng xe để điều chỉnh đèn tín hiệu tự động." },
    { field: "Y tế", app: "Theo dõi liên tục các chỉ số sinh tồn của bệnh nhân." }
  ]
};

export const ARCHITECTURE_LAYERS: ArchitectureLayer[] = [
  {
    title: "1. Tầng thu thập dữ liệu (Data Ingestion)",
    description: "Nhận dữ liệu từ nhiều nguồn: cảm biến, API, thiết bị di động...",
    tools: ["Apache Kafka", "RabbitMQ", "AWS Kinesis", "Azure Event Hub"]
  },
  {
    title: "2. Tầng xử lý luồng (Stream Processing)",
    description: "Xử lý, lọc, gộp, tổng hợp dữ liệu theo thời gian thực.",
    tools: ["Apache Flink", "Apache Spark Streaming", "Apache Storm", "Google Dataflow"]
  },
  {
    title: "3. Tầng lưu trữ và truy vấn",
    description: "Dữ liệu sau khi xử lý có thể lưu tạm vào In-memory database hoặc Data Warehouse.",
    tools: ["Redis", "Cassandra", "Snowflake", "BigQuery"]
  },
  {
    title: "4. Tầng hiển thị và phân tích",
    description: "Dữ liệu được hiển thị thông qua dashboard trực quan.",
    tools: ["Grafana", "Kibana", "Power BI", "Tableau"]
  }
];

export const TECH_STACK_DATA: TechItem[] = [
  { name: "Apache Kafka", function: "Thu thập và truyền dữ liệu dạng luồng", note: "Mở rộng dễ dàng" },
  { name: "Apache Spark Streaming", function: "Phân tích dữ liệu dạng micro-batch", note: "Phổ biến nhất" },
  { name: "Apache Flink", function: "Phân tích dữ liệu thời gian thực thực sự", note: "Hỗ trợ xử lý sự kiện chính xác" },
  { name: "Google Cloud Dataflow", function: "Dịch vụ xử lý luồng trên đám mây", note: "Tích hợp AI dễ dàng" },
  { name: "AWS Kinesis", function: "Thu thập và xử lý dữ liệu thời gian thực trên AWS", note: "Linh hoạt và mở rộng tốt" }
];
