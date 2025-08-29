import { Button } from '@/src/shared/components/ui/Button';
import { ThemedText } from '@/src/shared/components/ui/ThemedText';
import { ThemedView } from '@/src/shared/components/ui/ThemedView';
import { useAppTheme } from '@/src/shared/theme';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { z } from 'zod';

// 表单验证schema
const formSchema = z.object({
  personalInfo: z.object({
    firstName: z.string().min(1, '请输入姓'),
    lastName: z.string().min(1, '请输入名'),
    email: z.string().email('请输入有效的邮箱地址'),
    phone: z.string().regex(/^1[3-9]\d{9}$/, '请输入有效的手机号码'),
    birthDate: z.string().min(1, '请选择出生日期'),
  }),
  address: z.object({
    country: z.string().min(1, '请选择国家'),
    province: z.string().min(1, '请选择省份'),
    city: z.string().min(1, '请选择城市'),
    street: z.string().min(1, '请输入详细地址'),
    zipCode: z.string().regex(/^\d{6}$/, '请输入6位邮政编码'),
  }),
  preferences: z.object({
    newsletter: z.boolean(),
    notifications: z.boolean(),
    marketing: z.boolean(),
    language: z.enum(['zh', 'en']),
    theme: z.enum(['light', 'dark', 'auto']),
  }),
  additional: z.object({
    bio: z.string().max(500, '简介不能超过500字'),
    interests: z.array(z.string()).min(1, '请至少选择一个兴趣'),
    experience: z.enum(['beginner', 'intermediate', 'advanced']),
  }),
});

type FormData = z.infer<typeof formSchema>;

// 模拟API提交
const submitForm = async (data: FormData): Promise<{ success: boolean; message: string }> => {
  await new Promise(resolve => setTimeout(resolve, 2000));

  // 模拟随机成功/失败
  if (Math.random() > 0.2) {
    return { success: true, message: '表单提交成功！' };
  } else {
    throw new Error('服务器暂时不可用，请稍后重试');
  }
};

export default function FormDemoScreen() {
  const theme = useAppTheme();
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    watch,
    setValue,
    trigger,
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    mode: 'onChange',
    defaultValues: {
      personalInfo: {
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        birthDate: '',
      },
      address: {
        country: '',
        province: '',
        city: '',
        street: '',
        zipCode: '',
      },
      preferences: {
        newsletter: false,
        notifications: true,
        marketing: false,
        language: 'zh',
        theme: 'auto',
      },
      additional: {
        bio: '',
        interests: [],
        experience: 'beginner',
      },
    },
  });

  const mutation = useMutation({
    mutationFn: submitForm,
    onSuccess: data => {
      Alert.alert('成功', data.message);
      // 重置表单或导航到其他页面
    },
    onError: (error: Error) => {
      Alert.alert('错误', error.message);
    },
  });

  const steps = [
    { title: '个人信息', key: 'personalInfo' },
    { title: '地址信息', key: 'address' },
    { title: '偏好设置', key: 'preferences' },
    { title: '附加信息', key: 'additional' },
  ];

  const interests = [
    '科技',
    '体育',
    '音乐',
    '旅行',
    '美食',
    '摄影',
    '阅读',
    '游戏',
    '电影',
    '艺术',
    '健身',
    '编程',
  ];

  const countries = ['中国', '美国', '英国', '日本', '韩国'];
  const provinces = ['北京', '上海', '广东', '浙江', '江苏'];
  const cities = ['北京市', '上海市', '广州市', '深圳市', '杭州市'];

  const handleInterestToggle = (interest: string) => {
    const newInterests = selectedInterests.includes(interest)
      ? selectedInterests.filter(i => i !== interest)
      : [...selectedInterests, interest];

    setSelectedInterests(newInterests);
    setValue('additional.interests', newInterests);
    trigger('additional.interests');
  };

  const handleNext = async () => {
    const stepKey = steps[currentStep].key as keyof FormData;
    const isStepValid = await trigger(stepKey);

    if (isStepValid && currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const onSubmit = (data: FormData) => {
    mutation.mutate(data);
  };

  const renderFormField = (
    name: any,
    label: string,
    placeholder: string,
    options?: { multiline?: boolean; keyboardType?: any; secureTextEntry?: boolean }
  ) => (
    <View style={styles.fieldContainer}>
      <ThemedText type="defaultSemiBold" style={styles.fieldLabel}>
        {label}
      </ThemedText>
      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={[
              styles.textInput,
              {
                backgroundColor: theme.colors.surface,
                borderColor: (errors as any)[name.split('.')[0]]?.[name.split('.')[1]]
                  ? theme.colors.error
                  : theme.colors.border,
                color: theme.colors.text,
              },
              options?.multiline && styles.multilineInput,
            ]}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            placeholder={placeholder}
            placeholderTextColor={theme.colors.textSecondary}
            {...options}
          />
        )}
      />
      {(errors as any)[name.split('.')[0]]?.[name.split('.')[1]] && (
        <Text style={[styles.errorText, { color: theme.colors.error }]}>
          {(errors as any)[name.split('.')[0]]?.[name.split('.')[1]]?.message}
        </Text>
      )}
    </View>
  );

  const renderSelectField = (name: any, label: string, options: string[], currentValue: string) => (
    <View style={styles.fieldContainer}>
      <ThemedText type="defaultSemiBold" style={styles.fieldLabel}>
        {label}
      </ThemedText>
      <View style={styles.selectContainer}>
        {options.map(option => (
          <TouchableOpacity
            key={option}
            style={[
              styles.selectOption,
              {
                backgroundColor:
                  currentValue === option ? theme.colors.primary : theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
            onPress={() => {
              setValue(name, option);
              trigger(name);
            }}
          >
            <Text
              style={[
                styles.selectOptionText,
                { color: currentValue === option ? theme.colors.background : theme.colors.text },
              ]}
            >
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderPersonalInfo = () => (
    <View>
      {renderFormField('personalInfo.firstName', '姓', '请输入您的姓')}
      {renderFormField('personalInfo.lastName', '名', '请输入您的名')}
      {renderFormField('personalInfo.email', '邮箱', '请输入邮箱地址', {
        keyboardType: 'email-address',
      })}
      {renderFormField('personalInfo.phone', '手机号', '请输入手机号码', {
        keyboardType: 'phone-pad',
      })}
      {renderFormField('personalInfo.birthDate', '出生日期', 'YYYY-MM-DD')}
    </View>
  );

  const renderAddress = () => (
    <View>
      {renderSelectField('address.country', '国家', countries, watch('address.country'))}
      {renderSelectField('address.province', '省份', provinces, watch('address.province'))}
      {renderSelectField('address.city', '城市', cities, watch('address.city'))}
      {renderFormField('address.street', '详细地址', '请输入街道地址')}
      {renderFormField('address.zipCode', '邮政编码', '请输入6位邮政编码', {
        keyboardType: 'numeric',
      })}
    </View>
  );

  const renderPreferences = () => (
    <View>
      <View style={styles.fieldContainer}>
        <View style={styles.switchContainer}>
          <ThemedText type="defaultSemiBold">接收新闻通讯</ThemedText>
          <Controller
            control={control}
            name="preferences.newsletter"
            render={({ field: { onChange, value } }) => (
              <Switch
                value={value}
                onValueChange={onChange}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                thumbColor={theme.colors.background}
              />
            )}
          />
        </View>
      </View>

      <View style={styles.fieldContainer}>
        <View style={styles.switchContainer}>
          <ThemedText type="defaultSemiBold">推送通知</ThemedText>
          <Controller
            control={control}
            name="preferences.notifications"
            render={({ field: { onChange, value } }) => (
              <Switch
                value={value}
                onValueChange={onChange}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                thumbColor={theme.colors.background}
              />
            )}
          />
        </View>
      </View>

      <View style={styles.fieldContainer}>
        <View style={styles.switchContainer}>
          <ThemedText type="defaultSemiBold">营销信息</ThemedText>
          <Controller
            control={control}
            name="preferences.marketing"
            render={({ field: { onChange, value } }) => (
              <Switch
                value={value}
                onValueChange={onChange}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                thumbColor={theme.colors.background}
              />
            )}
          />
        </View>
      </View>

      {renderSelectField(
        'preferences.language',
        '语言',
        ['zh', 'en'],
        watch('preferences.language')
      )}
      {renderSelectField(
        'preferences.theme',
        '主题',
        ['light', 'dark', 'auto'],
        watch('preferences.theme')
      )}
    </View>
  );

  const renderAdditional = () => (
    <View>
      {renderFormField('additional.bio', '个人简介', '请输入个人简介（最多500字）', {
        multiline: true,
      })}

      <View style={styles.fieldContainer}>
        <ThemedText type="defaultSemiBold" style={styles.fieldLabel}>
          兴趣爱好
        </ThemedText>
        <View style={styles.interestsContainer}>
          {interests.map(interest => (
            <TouchableOpacity
              key={interest}
              style={[
                styles.interestChip,
                {
                  backgroundColor: selectedInterests.includes(interest)
                    ? theme.colors.primary
                    : theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
              onPress={() => handleInterestToggle(interest)}
            >
              <Text
                style={[
                  styles.interestText,
                  {
                    color: selectedInterests.includes(interest)
                      ? theme.colors.background
                      : theme.colors.text,
                  },
                ]}
              >
                {interest}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {errors.additional?.interests && (
          <Text style={[styles.errorText, { color: theme.colors.error }]}>
            {errors.additional.interests.message}
          </Text>
        )}
      </View>

      {renderSelectField(
        'additional.experience',
        '经验水平',
        ['beginner', 'intermediate', 'advanced'],
        watch('additional.experience')
      )}
    </View>
  );

  const renderStepIndicator = () => (
    <View style={styles.stepIndicator}>
      {steps.map((step, index) => (
        <View key={step.key} style={styles.stepItem}>
          <View
            style={[
              styles.stepCircle,
              {
                backgroundColor: index <= currentStep ? theme.colors.primary : theme.colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.stepNumber,
                {
                  color:
                    index <= currentStep ? theme.colors.background : theme.colors.textSecondary,
                },
              ]}
            >
              {index + 1}
            </Text>
          </View>
          <Text
            style={[
              styles.stepTitle,
              { color: index === currentStep ? theme.colors.primary : theme.colors.textSecondary },
            ]}
          >
            {step.title}
          </Text>
        </View>
      ))}
    </View>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0:
        return renderPersonalInfo();
      case 1:
        return renderAddress();
      case 2:
        return renderPreferences();
      case 3:
        return renderAdditional();
      default:
        return null;
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ThemedView style={styles.container}>
        {renderStepIndicator()}

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.formContainer}>
            <ThemedText type="title" style={styles.stepHeader}>
              {steps[currentStep].title}
            </ThemedText>

            {renderCurrentStep()}
          </View>
        </ScrollView>

        <View style={[styles.buttonContainer, { backgroundColor: theme.colors.background }]}>
          <View style={styles.buttonRow}>
            {currentStep > 0 && (
              <Button
                title="上一步"
                onPress={handlePrevious}
                variant="outline"
                style={styles.button}
              />
            )}

            {currentStep < steps.length - 1 ? (
              <Button
                title="下一步"
                onPress={handleNext}
                style={currentStep === 0 ? styles.fullWidthButton : styles.button}
              />
            ) : (
              <Button
                title={mutation.isPending ? '提交中...' : '提交表单'}
                onPress={handleSubmit(onSubmit)}
                disabled={!isValid || mutation.isPending}
                style={styles.button}
              />
            )}
          </View>
        </View>
      </ThemedView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  stepIndicator: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: 'rgba(0,0,0,0.02)',
  },
  stepItem: {
    alignItems: 'center',
    flex: 1,
  },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  stepNumber: {
    fontSize: 14,
    fontWeight: '600',
  },
  stepTitle: {
    fontSize: 12,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  formContainer: {
    padding: 20,
  },
  stepHeader: {
    marginBottom: 24,
    textAlign: 'center',
  },
  fieldContainer: {
    marginBottom: 16,
  },
  fieldLabel: {
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    minHeight: 44,
  },
  multilineInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
  },
  selectContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  selectOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
  },
  selectOptionText: {
    fontSize: 14,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  interestsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  interestChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  interestText: {
    fontSize: 14,
  },
  buttonContainer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
  },
  fullWidthButton: {
    flex: 1,
  },
});
