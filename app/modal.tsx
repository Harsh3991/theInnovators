import { Link } from 'expo-router';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';

export default function ModalScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.modalContent}>
        <Text style={styles.title}>Agentic AI System</Text>
        <Text style={styles.subtitle}>Predictive Maintenance Platform</Text>
        
        <View style={styles.infoSection}>
          <Text style={styles.infoText}>
            • Master Agent orchestrates 8 specialized Worker Agents
          </Text>
          <Text style={styles.infoText}>
            • Real-time vehicle health monitoring and predictions
          </Text>
          <Text style={styles.infoText}>
            • AI-driven maintenance scheduling and optimization
          </Text>
          <Text style={styles.infoText}>
            • UEBA security monitoring and threat detection
          </Text>
          <Text style={styles.infoText}>
            • Comprehensive analytics and reporting system
          </Text>
        </View>

        <Link href="/" asChild>
          <TouchableOpacity style={styles.closeButton}>
            <Text style={styles.closeButtonText}>Return to Dashboard</Text>
          </TouchableOpacity>
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
    textAlign: 'center',
  },
  infoSection: {
    width: '100%',
    marginBottom: 24,
  },
  infoText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
    lineHeight: 20,
  },
  closeButton: {
    backgroundColor: '#1976D2',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 6,
  },
  closeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
