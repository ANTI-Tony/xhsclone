import Foundation
import UserNotifications

class SMSManager {
    static let shared = SMSManager()
    private var store: TransactionStore?
    
    func setup(with store: TransactionStore) {
        self.store = store
    }
    
    func requestSMSPermission() {
        let center = UNUserNotificationCenter.current()
        center.requestAuthorization(options: [.alert, .badge, .sound]) { granted, error in
            if granted {
                print("短信权限获取成功")
            } else {
                print("短信权限获取失败: \(error?.localizedDescription ?? "")")
            }
        }
    }
    
    func parseWeChatPaymentSMS(_ message: String) -> Transaction? {
        // 微信支付短信模式
        let patterns = [
            ".*微信支付收款.*?([0-9]+(?:\\.[0-9]+)?)元.*",
            ".*微信支付.*?支付([0-9]+(?:\\.[0-9]+)?)元.*",
            ".*支付宝支付了([0-9]+(?:\\.[0-9]+)?)元.*"
        ]
        
        return parseWithPatterns(message, patterns: patterns, category: .shopping, note: "微信支付")
    }
    
    private func parseApplePaySMS(_ message: String) -> Transaction? {
        let patterns = [
            // Commonwealth Bank 格式
            "Commonwealth Bank of Australia.*?\\$([0-9]+\\.?[0-9]*)",
            // 其他可能的格式
            ".*Apple Pay支付.*?([0-9]+(?:\\.[0-9]+)?)元.*",
            ".*通过Apple Pay消费([0-9]+(?:\\.[0-9]+)?).*",
            ".*支出.*?\\$([0-9]+\\.?[0-9]*)"
        ]
        
        print("开始解析银行短信: \(message)")  // 调试日志
        
        for pattern in patterns {
            if let regex = try? NSRegularExpression(pattern: pattern),
               let match = regex.firstMatch(in: message, range: NSRange(message.startIndex..., in: message)),
               let range = Range(match.range(at: 1), in: message) {
                
                let amountStr = String(message[range])
                if let amount = Double(amountStr) {
                    print("成功解析金额: \(amount)")  // 调试日志
                    return Transaction(
                        amount: amount,
                        type: .expense,
                        category: .shopping,
                        note: "Apple Pay"
                    )
                }
            }
        }
        
        print("解析失败") // 调试日志
        return nil
    }
    
    // 通用解析方法
    private func parseWithPatterns(_ message: String, patterns: [String], category: Category, note: String) -> Transaction? {
        for pattern in patterns {
            if let regex = try? NSRegularExpression(pattern: pattern),
               let match = regex.firstMatch(in: message, range: NSRange(message.startIndex..., in: message)),
               let range = Range(match.range(at: 1), in: message),
               let amount = Double(message[range]) {
                
                print("解析成功: 金额 \(amount), 类型: \(note)")
                
                return Transaction(
                    amount: amount,
                    type: .expense,
                    category: category,
                    note: note
                )
            }
        }
        return nil
    }
    
    // 测试方法
    func testSMSParsing() {
        let testMessages = [
            // 微信支付测试
            "【微信支付】微信支付收款0.01元（商户单号：123456）",
            "【微信支付】微信支付向商家支付100.00元",
            "【微信支付】支付宝支付了88.88元",
            
            // Apple Pay 测试
            "【招商银行】您账户0000于12月15日通过Apple Pay消费88.80元",
            "【建设银行】您尾号0000的借记卡账户12月15日支出人民币66.60元，商户：Apple Pay",
            "【工商银行】您于12月15日15:15通过Apple Pay支付59.90元"
        ]
        
        print("\n=== 开始短信解析测试 ===")
        for message in testMessages {
            print("\n测试短信: \(message)")
            if let transaction = parseWeChatPaymentSMS(message) ?? parseApplePaySMS(message) {
                print("✅ 解析成功:")
                print("- 金额: \(transaction.amount)")
                print("- 类型: \(transaction.type)")
                print("- 分类: \(transaction.category.rawValue)")
                print("- 备注: \(transaction.note ?? "")")
                if let store = self.store {
                   store.addTransaction(transaction)
                   print("✅ 交易已添加到存储")
                } else {
                   print("❌ store未初始化，无法添加交易")
                }
            } else {
                print("❌ 解析失败")
            }
        }
        print("\n=== 短信解析测试完成 ===")
    }
}
