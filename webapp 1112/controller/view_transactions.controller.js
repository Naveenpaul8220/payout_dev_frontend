
sap.ui.define([
    "sap/ui/core/mvc/Controller",
    'sap/ui/model/json/JSONModel',
    'sap/ui/core/library',
    "sap/ui/core/BusyIndicator",
    'sap/ui/model/Filter',
    'sap/ui/model/FilterOperator',
    'sap/m/MessageBox',
    "sap/m/MessageToast",

], function (Controller, JSONModel, coreLibrary, BusyIndicator, Filter, FilterOperator, MessageBox, MessageToast) {
    "use strict";
    var ValueState = coreLibrary.ValueState;

    return Controller.extend("payoutdev.controller.view_transactions", {
        onInit: function () {
            var that = this;
            that.oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
            that.globalModel = that.getOwnerComponent().getModel("globalModel");
            var oModel = new JSONModel(that.globalModel);
            oModel.setSizeLimit(500);
            that.getView().setModel(oModel, "oModel");
            that.URL = that.globalModel.URL;
            that.currentPage = 0;
            that.pageSize = 100;
            that.onGetPaginationCOunt();
            that.onCompanyCodeGet();
            that.onAccountDisplay();  
        },

        onReset: function () {
            var oTable = this.getView().byId("idACDOCAtable");
            var oItemsBinding = oTable.getBinding("items");
            var oFilter = [];
            oItemsBinding.filter(oFilter);

            this.byId("GetCompanyCode").setSelectedKey("");
            this.byId("GetVenture").setSelectedKey("");
            this.byId("iddate").setValue("");
        },

        onSearch: function () {
            var that = this;
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();
            var oTable = that.getView().byId("idACDOCAtable");
            var oItemsBinding = oTable.getBinding();
            var sTextCompanyCodenotempty = that.oResourceBundle.getText("CompanyCodenotempty");
            var sTextFiltersapplied = that.oResourceBundle.getText("Filtersapplied");
            let companycode = that.byId("GetCompanyCode").getSelectedKey();
            let venture = that.byId("GetVenture").getSelectedKey();
            if ((!companycode) && (!venture)) {
                MessageBox.warning (sTextCompanyCodenotempty);
                return false;
            }
            if (!companycode) {
                var companySel = {};
            } else {
                var companySel = new Filter("BUKRS", FilterOperator.EQ, companycode);
            }
            if (!venture) {
                var ventureSel = {};
            } else {
                var ventureSel = new Filter("VNAME", FilterOperator.EQ, venture);
            }
            var oFilter = [companySel, ventureSel];
            oItemsBinding.filter(oFilter, false);
            MessageToast.show (sTextFiltersapplied);
        })
        },

        onCompanyCodeGet: function () {
            var that = this;
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();
            jQuery.ajax({
                type: "GET",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                url: that.URL + "/pracompanycode_cc_2022",
                dataType: "json",
                async: false,
                success: function (data) {
                    var oModelGetCompanyCode = new JSONModel(data);
                    oModelGetCompanyCode.setSizeLimit(500);
                    that.getView().setModel(oModelGetCompanyCode, "oModelGetCompanyCode");
                },
                error: function (e) {
                    console.log("error: " + e);
                },
            });
        });
        },

        onGetVentureReplication: function (oEvent) {
            var sTextValidVenture = this.oResourceBundle.getText("ValidVenture");
                var oValidatedComboBox = oEvent.getSource(),
                sSelectedKey = oValidatedComboBox.getSelectedKey(),
                sValue = oValidatedComboBox.getValue();
            if (!sSelectedKey && sValue) {
                oValidatedComboBox.setValueState(ValueState.Error);
                oValidatedComboBox.setValueStateText(sTextValidVenture);
            } else {
                oValidatedComboBox.setValueState(ValueState.None);
            }
        },

        onGetVenture: function (oEvent) {
            var sTextValidCompanyCode = this.oResourceBundle.getText("ValidCompanyCode");
            var oValidatedComboBox = oEvent.getSource(),
                sSelectedKey = oValidatedComboBox.getSelectedKey(),
                sValue = oValidatedComboBox.getValue();

            if (!sSelectedKey && sValue) {
                oValidatedComboBox.setValueState(ValueState.Error);
                oValidatedComboBox.setValueStateText(sTextValidCompanyCode);
            } else {
                oValidatedComboBox.setValueState(ValueState.None);
            }

            var that = this;
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();
            let companycode = that.getView().byId("GetCompanyCode").getSelectedKey();
            that.getView().byId("GetVenture").setSelectedKey();
            jQuery.ajax({
                type: "GET",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                url: that.URL + "/praventurewithzero_cc_2022/" + companycode,
                dataType: "json",
                async: false,
                success: function (data) {
                    var oModelGetVenture = new JSONModel(data);
                    oModelGetVenture.setSizeLimit(500);
                    that.getView().setModel(oModelGetVenture, "oModelGetVenture");
                },
                error: function (e) {
                    console.log("error: " + e);
                },
            });
            });
        },

        onAccountDisplay: function () {
            var that = this;
            if (that.currentPage === 0 && that.pageSize === 100) {
                that.byId("back").setEnabled(false)
            } else {
                that.byId("back").setEnabled(true)
            }
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();
            jQuery.ajax({
                type: "GET",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                url: that.URL + "/praacctdocdisplayfull?from=" + that.currentPage + "&to=" + that.pageSize,
                dataType: "json",
                async: false,
                success: function (data) {
                    that.globalModel.replicationdata = data;
                    that.globalModel.count = data.data.length
                    if (that.globalModel.count === 0) {
                        that.byId("next").setEnabled(false)
                    } else {
                        that.byId("next").setEnabled(true)
                    }
                    var oModelRunACDOCAGet = new JSONModel(data);
                    oModelRunACDOCAGet.setSizeLimit(500);
                    that.getView().setModel(oModelRunACDOCAGet, "oModelRunACDOCAGet");
                    that.globalModel.replicationdata.data.forEach(element => {
                        if (element.SALE_DT) {
                            var date = element.SALE_DT.toString();
                            var dataArray = date.split('');
                            var format = dataArray[4] + '' + dataArray[5] + '-' + dataArray[6] + '' + dataArray[7] + '-' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3];
                            element.SALE_DT_FORMAT = format.toString();
                        } else {
                            element.SALE_DT_FORMAT = '';
                        }
                        if (element.ACCT_PERIOD) {
                            var date = element.ACCT_PERIOD.toString();
                            var dataArray = date.split('');
                            var format = dataArray[4] + '' + dataArray[5] + '-' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3];
                            element.ACCT_PERIOD_FORMAT = format.toString();
                        } else {
                            element.ACCT_PERIOD_FORMAT = '';
                        }
                        if (element.OIU_TIMESTAMP) {
                            var date = element.OIU_TIMESTAMP.toString();
                            var dataArray = date.split('');
                            var format = dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '-' + dataArray[4] + '' + dataArray[5] + '-' + dataArray[6] + '' + dataArray[7] + ' ' + dataArray[8] + '' + dataArray[9] + ':' + dataArray[10] + '' + dataArray[11] + ':' + dataArray[12] + '' + dataArray[13];
                            element.OIU_TIMESTAMP_FORMAT = format.toString();
                        } else {
                            element.OIU_TIMESTAMP_FORMAT = '';
                        }
                    });
                },
                error: function(e){
                    console.log("error" + e);
                }
            });
        });
        },

        onPreviousPage:function(){
            this.currentPage -= 100;
            this.pageSize -= 100
            this.onAccountDisplay();
          },

          onNextPage: function () {
            this.currentPage += 100;
            this.pageSize += 100
            this.onAccountDisplay();
          },

          onGetPaginationCOunt: function(){
            var that = this;
            jQuery.ajax({
                type: "GET",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                url: that.URL + `/praacctdoccount`,
                dataType: "json",
                async: true,
                success: function (data) {
                     that.page = Math.ceil(data.data[0].COUNT / 100);  
                },
                error: function(e){
                    console.log("error" + e);
                }
            });
        },
    });
});