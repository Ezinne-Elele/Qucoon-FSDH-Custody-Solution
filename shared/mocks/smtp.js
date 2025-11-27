const logger = require('../config/logger');

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const mockSMTP = {
  // Mock email sending
  sendEmail: async (to, subject, body, attachments = []) => {
    await delay(300);
    
    logger.info('Mock SMTP: Sending email', { 
      to, 
      subject,
      attachments: attachments.length 
    });
    
    // In production, this would send actual emails
    // For demo, just log the email content
    console.log('\n=== MOCK EMAIL ===');
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Body: ${body.substring(0, 200)}...`);
    if (attachments.length > 0) {
      console.log(`Attachments: ${attachments.map(a => a.filename).join(', ')}`);
    }
    console.log('==================\n');
    
    return {
      success: true,
      messageId: `EMAIL-${Date.now()}`,
      sent: true,
      timestamp: new Date(),
    };
  },

  // Mock email notification
  sendNotification: async (recipient, notificationType, data) => {
    await delay(300);
    
    logger.info('Mock SMTP: Sending notification', { 
      recipient, 
      type: notificationType 
    });
    
    const templates = {
      trade_settled: `Trade ${data.tradeId} has been settled successfully.`,
      reconciliation_break: `Reconciliation break detected for ${data.reconciliationId}.`,
      corporate_action: `Corporate action ${data.actionId} requires your attention.`,
      exception_created: `Exception ${data.exceptionId} has been created.`,
      invoice_generated: `Invoice ${data.invoiceId} has been generated.`,
    };
    
    const subject = `FSDH Custody: ${notificationType.replace(/_/g, ' ').toUpperCase()}`;
    const body = templates[notificationType] || `Notification: ${notificationType}`;
    
    return mockSMTP.sendEmail(recipient, subject, body);
  },
};

module.exports = mockSMTP;

