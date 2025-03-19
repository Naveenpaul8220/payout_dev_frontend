sap.ui.define([
    'sap/ui/core/mvc/Controller',
    'sap/ui/model/json/JSONModel',
    "sap/ui/core/BusyIndicator",
    'sap/ui/core/library',
    "payoutdev/model/formatter",
    'sap/ui/model/Filter',
    'sap/ui/model/FilterOperator',
	'sap/m/MessageBox',
    
], function (Controller, JSONModel, BusyIndicator, coreLibrary, formatter, Filter, FilterOperator, MessageBox) {
    "use strict";
    var ValueState = coreLibrary.ValueState;
    return Controller.extend("payoutdev.controller.Audit_Logs", {
		formatter: formatter,
/**
 * Initializes the component.
 *
 * @function
 * @private
 */
        onInit: function () {
			this.CurrentPage = 0;
    this.PageSize = 100; // Assuming each page contains 100 records
    this.getView().setModel(new JSONModel({
        currentRange: "Showing: 1 to 100"
    }), "oView");
			 // Set up a global model and attach it to the view
			 this.globalModel = this.getOwnerComponent().getModel("globalModel");
			 var oModel = new JSONModel(this.globalModel);
			 oModel.setSizeLimit(500);
			 this.getView().setModel(oModel, "oModel");
		 
			 // Set the URL from the global model
			 this.URL = this.globalModel.URL;
           this.onLoadLogs(); 
		   
        },

		onNextPage: function() {
			this.CurrentPage += this.PageSize;
			this.fetchData();
			this.getView().byId("idBtnBackFetch").setEnabled(true);
		},
		
		onBackPage: function() {
			if (this.CurrentPage >= this.PageSize) {
				this.CurrentPage -= this.PageSize;
				this.fetchData();
			}
			if (this.CurrentPage < this.PageSize) {
				this.getView().byId("idBtnBackFetch").setEnabled(false);
			}
		},
		fetchData: function() {
			var that = this;
			if (that.Payout_ID) {
				that.API = that.URL + `/getAuditLogsPayout?PAYOUT_ID=${that.Payout_ID}&PAGE=${that.CurrentPage}`
			} else if(that.StartDate){
				that.API = that.URL + `/getAuditLogsPayout?PAGE=${that.CurrentPage}&FROM=${that.start_date}&TO=${that.end_date}`
			} else {
				that.API = that.URL + `/getAuditLogsPayout?PAGE=${that.CurrentPage}`
			}
			
			BusyIndicator.show(0);
			jQuery.ajax({
				type: "GET",
				headers: {
					auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
				},
				contentType: "application/json",
				url: that.API,
				dataType: "json",
				async: true,
				success: function(data) {
					data.data.map(element =>{
						if (element.NEW_VALUE == "" || element.NEW_VALUE == null) {
							element.NEW_VALUE = "N/A"
						}
						if (element.OLD_VALUE == "" ||  element.OLD_VALUE == null) {
							element.OLD_VALUE = "N/A"
						}
						if (element.DESCRIPTION) {
							// Function to extract Payout ID from DESCRIPTION
							const extractPayoutIdFromDescription = (description) => {
							   const payoutIdMatch = description.match(/Payout ID (\d+)/);
							   return payoutIdMatch ? payoutIdMatch[1] : null;
						   };
				   
						   // Extract the Payout ID and map it to the current element
						   const payoutId = extractPayoutIdFromDescription(element.DESCRIPTION);
						   element.PAYOUT_ID = payoutId;

						   // Function to remove `, Payout ID` when condition is met
const cleanDescription = (description) => {
    if (description.includes("WBS Provision details have been")) {
        return description.replace(/, Payout ID \d+/g, '');
    }
    return description;
};

							element.DESCRIPTION = cleanDescription(element.DESCRIPTION)
					   }
					})
					BusyIndicator.hide();
					if (data.data.length < 100) {
						that.getView().byId("idBtnNextFetch").setEnabled(false);
					} else {
						that.getView().byId("idBtnNextFetch").setEnabled(true);
					}
					let oModelLogs = new JSONModel(data.data);
					oModelLogs.setSizeLimit(999999);
					that.getView().setModel(oModelLogs, "oModelLogs");
					var startRecord = that.CurrentPage + 1;
					var endRecord = that.CurrentPage + data.data.length;
					that.getView().getModel("oView").setProperty("/currentRange", "Showing: " + startRecord + " to " + endRecord + "/" + data.total);
		
				   
				},
				error: function(e) {
					BusyIndicator.hide();
					console.log("error: " + e);
				},
			});
		},

        onLoadLogs: function(){
			let that = this;
			BusyIndicator.show(0);
			jQuery.ajax({
				type: "GET",
				headers: {
					auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
				},
				contentType: "application/json",
				url: that.URL + `/getAuditLogsPayout?PAGE=${that.CurrentPage}`,
				dataType: "json",
				success: function (data) {
					data.data.map(element =>{
						if (element.CREATED_AT) {
							
							// Create a new Date object from the string
const date = new Date(element.CREATED_AT);

// Format the date as YYYY-MM-DD HH:mm:ss
element.CREATED_AT = date.toISOString().slice(0, 19).replace('T', ' ');
						}
						if (element.NEW_VALUE == "" || element.NEW_VALUE == null) {
							element.NEW_VALUE = "N/A"
						}
						if (element.OLD_VALUE == "" ||  element.OLD_VALUE == null) {
							element.OLD_VALUE = "N/A"
						}
						if (element.DESCRIPTION) {
							 // Function to extract Payout ID from DESCRIPTION
							 const extractPayoutIdFromDescription = (description) => {
								const payoutIdMatch = description.match(/Payout ID (\d+)/);
								return payoutIdMatch ? payoutIdMatch[1] : null;
							};
					
							// Extract the Payout ID and map it to the current element
							const payoutId = extractPayoutIdFromDescription(element.DESCRIPTION);
							element.PAYOUT_ID = payoutId;

							// Function to remove `, Payout ID` when condition is met
const cleanDescription = (description) => {
    if (description.includes("WBS Provision details have been")) {
        return description.replace(/, Payout ID \d+/g, '');
    }
    return description;
};

							element.DESCRIPTION = cleanDescription(element.DESCRIPTION)

						}
					})
					BusyIndicator.hide();
					let oModelLogs = new JSONModel(data.data);
					oModelLogs.setSizeLimit(999999);
					that.getView().setModel(oModelLogs, "oModelLogs");
				var startRecord = that.CurrentPage + 1;
					var endRecord = that.CurrentPage + data.data.length;
				that.getView().getModel("oView").setProperty("/currentRange", "Showing: " + startRecord + " to " + endRecord + "/" + data.total);
				},
				error: function (e) {
					BusyIndicator.hide();
					console.log("error", e);
				},
			});
		},

		onPressRefresh: function(){
			this.onLoadLogs();
		},

		onSearch: function(){
			this.CurrentPage = 0;
			this.getView().byId("idBtnBackFetch").setEnabled(false);
			var StartDate = this.byId("idIssueDate1").getValue();
			this.StartDate = StartDate;
			// Date formatting logic when StartDate are present
			if (StartDate !== "") {
				StartDate = StartDate.toString();
				const myArray = StartDate.split(' - ');
				const accounting_start_date = myArray[0].toString()
				var dataArray = accounting_start_date.split('/');
				var Start_date_format = dataArray[2] + '-' + dataArray[0] + '-' + dataArray[1];
				this.start_date = Start_date_format
				const accounting_end_date = myArray[1].toString()
				var dataArray = accounting_end_date.split('/');
				var End_date_format = dataArray[2] + '-' + dataArray[0] + '-' + dataArray[1];
				this.end_date = End_date_format
				let that = this;
			BusyIndicator.show(0);
			jQuery.ajax({
				type: "GET",
				headers: {
					auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
				},
				contentType: "application/json",
				url: that.URL + `/getAuditLogsPayout?PAGE=100&FROM=${Start_date_format}&TO=${End_date_format}`,
				dataType: "json",
				success: function (data) {
					let count = data.total;
							if (count > 100) {
								that.getView().byId("idBtnNextFetch").setEnabled(true);
							} else {
								that.getView().byId("idBtnNextFetch").setEnabled(false);
							}
					data.data.map(element =>{
						if (element.CREATED_AT) {
							// let datearray = element.CREATED_AT.split(" ")[0];
							// datearray = datearray.split("-")
							// datearray = datearray[1] + "-" + datearray[2] + "-" + datearray[0];
							// element.CREATED_AT = datearray;
							// Create a new Date object from the string
const date = new Date(element.CREATED_AT);

// Format the date as YYYY-MM-DD HH:mm:ss
element.CREATED_AT = date.toISOString().slice(0, 19).replace('T', ' ');
						}
						if (element.NEW_VALUE == "" || element.NEW_VALUE == null) {
							element.NEW_VALUE = "N/A"
						}
						if (element.OLD_VALUE == "" ||  element.OLD_VALUE == null) {
							element.OLD_VALUE = "N/A"
						}
						if (element.DESCRIPTION) {
							// Function to extract Payout ID from DESCRIPTION
							const extractPayoutIdFromDescription = (description) => {
							   const payoutIdMatch = description.match(/Payout ID (\d+)/);
							   return payoutIdMatch ? payoutIdMatch[1] : null;
						   };
				   
						   // Extract the Payout ID and map it to the current element
						   const payoutId = extractPayoutIdFromDescription(element.DESCRIPTION);
						   element.PAYOUT_ID = payoutId;

						   // Function to remove `, Payout ID` when condition is met
const cleanDescription = (description) => {
    if (description.includes("WBS Provision details have been")) {
        return description.replace(/, Payout ID \d+/g, '');
    }
    return description;
};

							element.DESCRIPTION = cleanDescription(element.DESCRIPTION)
					   }
					})
					BusyIndicator.hide();
					that.createddatefilter=data.data;
					that.datefilter = data.data
					let oModelLogs = new JSONModel(data.data);
					oModelLogs.setSizeLimit(999999);
					that.getView().setModel(oModelLogs, "oModelLogs");
                   // console.log("oModelLogs", oModelLogs);
				   var startRecord = that.CurrentPage + 1;
					var endRecord = that.CurrentPage + data.data.length;
				that.getView().getModel("oView").setProperty("/currentRange", "Showing: " + startRecord + " to " + endRecord + "/" + data.total);
				},
				error: function (e) {
					BusyIndicator.hide();
					console.log("error", e);
				},
			});
			}
			// if (!StartDate) {
			// 	var Startdate = {};
			// } else {
			// 	var Startdate = new Filter("CREATED_AT", FilterOperator.BT, Start_date_format, End_date_format);
			// }

			// // Create an array of filters
			// var oFilter = [Startdate];
			// // Update list binding
			// var oList = this.byId("auditlogs");
			// var oBinding = oList.getBinding("rows");
			// oBinding.filter(oFilter, "Application");
			
		},

		onGlobalSearch: function (event) {
			this.CurrentPage = 0;
			this.datefilter=[];
			this.getView().byId("idBtnBackFetch").setEnabled(false);
            let that = this;
                BusyIndicator.show(0);
                setTimeout(function () {
                    BusyIndicator.hide();
                    jQuery.ajax({
                        type: "GET",
                        headers: {
                            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                        },
                        contentType: "application/json",
                        url: that.URL + `/getAuditLogsPayout?PAYOUT_ID=${that.Payout_ID}&PAGE=0`,
                        dataType: "json",
                        async: false,
                        success: function (data) {
							let count = data.total;
							if (count > 100) {
								that.getView().byId("idBtnNextFetch").setEnabled(true);
							} else {
								that.getView().byId("idBtnNextFetch").setEnabled(false);
							}
                            data.data.map(element =>{
								if (element.CREATED_AT) {
									// let datearray = element.CREATED_AT.split(" ")[0];
									// datearray = datearray.split("-")
									// datearray = datearray[1] + "-" + datearray[2] + "-" + datearray[0];
									// element.CREATED_AT = datearray;
									// Create a new Date object from the string
		const date = new Date(element.CREATED_AT);
		
		// Format the date as YYYY-MM-DD HH:mm:ss
		element.CREATED_AT = date.toISOString().slice(0, 19).replace('T', ' ');
								}
								if (element.NEW_VALUE == "" || element.NEW_VALUE == null) {
									element.NEW_VALUE = "N/A"
								}
								if (element.OLD_VALUE == "" ||  element.OLD_VALUE == null) {
									element.OLD_VALUE = "N/A"
								}
								if (element.DESCRIPTION) {
									// Function to extract Payout ID from DESCRIPTION
									const extractPayoutIdFromDescription = (description) => {
									   const payoutIdMatch = description.match(/Payout ID (\d+)/);
									   return payoutIdMatch ? payoutIdMatch[1] : null;
								   };
						   
								   // Extract the Payout ID and map it to the current element
								   const payoutId = extractPayoutIdFromDescription(element.DESCRIPTION);
								   element.PAYOUT_ID = payoutId;
		
								   // Function to remove `, Payout ID` when condition is met
		const cleanDescription = (description) => {
			if (description.includes("WBS Provision details have been")) {
				return description.replace(/, Payout ID \d+/g, '');
			}
			return description;
		};
		
									element.DESCRIPTION = cleanDescription(element.DESCRIPTION)
							   }
							})
							BusyIndicator.hide();
							that.createddatefilter=data.data;
							
							let oModelLogs = new JSONModel(data.data);
							oModelLogs.setSizeLimit(999999);
							that.getView().setModel(oModelLogs, "oModelLogs");
						   
						   
						   	var startRecord = 1;
							var endRecord = data.total;
							that.getView().getModel("oView").setProperty("/currentRange", "Showing: " + startRecord + " to " + endRecord + "/" + data.total);
                        },
                        error: function (e) {
                            console.log("error", e);
                        }
                    })
                })
        },

		onSearchField: function(oEvent){
			// add filter for search
			var aFilters = [];
			var sQuery = oEvent.getSource().getValue();
			this.Payout_ID = sQuery
			if (sQuery && sQuery.length > 0) {
				// Create filters for each column you want to search
				var aColumnFilters = [
					new sap.ui.model.Filter("REQUEST_MODE", sap.ui.model.FilterOperator.Contains, sQuery),
					new sap.ui.model.Filter("PAYOUT_ID", sap.ui.model.FilterOperator.Contains, sQuery),
					new sap.ui.model.Filter("DESCRIPTION", sap.ui.model.FilterOperator.Contains, sQuery),
					new sap.ui.model.Filter("CREATED_BY", sap.ui.model.FilterOperator.Contains, sQuery),
					new sap.ui.model.Filter("CREATED_AT", sap.ui.model.FilterOperator.Contains, sQuery)
					// Add more filters for additional columns as needed
				];
			
				// Combine the filters with an OR operator
				var oCombinedFilter = new sap.ui.model.Filter({
					filters: aColumnFilters,
					and: false
				});
				
				aFilters.push(oCombinedFilter);
			}
			
			// Update list binding
			var oList = this.byId("auditlogs");
			var oBinding = oList.getBinding("rows");
			oBinding.filter(aFilters, "Application");	   
			this.CurrentPage = 0;		   
			var startRecord = 1;
			var endRecord = oBinding.iLength;		
			this.getView().getModel("oView").setProperty("/currentRange", "Showing: " + startRecord + "/" + endRecord);
			this.getView().byId("idBtnNextFetch").setEnabled(false);
			this.getView().byId("idBtnBackFetch").setEnabled(false);
			},

		onPressExport: function () {
			let that = this;
			// Check if no rows are selected
			if (this.createddatefilter || this.Payout_ID) {
				var oTable = this.byId("auditlogs");

				var oBinding = oTable.getBinding();
				
		if (oBinding.iLength == 0) {
			MessageBox.error("No data for download")
		} else {
			if (oBinding.iLength == 100) {
				if (that.datefilter.length != 0) {
					
					BusyIndicator.show(0);
                setTimeout(function () {
                    BusyIndicator.hide();
                    jQuery.ajax({
                        type: "GET",
                        headers: {
                            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                        },
                        contentType: "application/json",
                        url: that.URL + `/getAuditLogsPayout?FROM=${that.start_date}&TO=${that.end_date}`,
                        dataType: "json",
                        async: false,
                        success: function (data) {
							// Extract all data from the binding
				let aData = data.data
			
				 // Map and prepare data for export
				 var newData = aData.map((r) => ({
					Request_Type: r.REQUEST_MODE,
					Payout_ID: r.PAYOUT_ID,
					Description: r.DESCRIPTION,
					Old_Value: r.OLD_VALUE,
					New_Value: r.NEW_VALUE,
					Created_By: r.CREATED_BY,
					Created_At: r.CREATED_AT
				  }));

				// Create a JSON model with the retrieved data
				var aDataModel = new sap.ui.model.json.JSONModel(newData);
				that.getView().setModel(aDataModel, "myData");
		
				// Get the data from the model
				var myDataModel = that.getView().getModel("myData");
				var myResultsArray = myDataModel.getProperty("/");
		
				// Prompt user to confirm download
				sap.m.MessageBox.show(
					"Do you want to download the data?",
					sap.m.MessageBox.Icon.QUESTION,
					"Confirmation",
					[sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
					function (oAction) {
						// If user confirms, export data to Excel
						if (oAction === sap.m.MessageBox.Action.YES) {
							var workBook = XLSX.utils.book_new();
							var workSheet = XLSX.utils.json_to_sheet(myResultsArray);

							XLSX.utils.book_append_sheet(workBook, workSheet, "Audit Logs");
							var sFilename = "Audit Logs.xlsx";
							XLSX.writeFile(workBook, sFilename);
						}
					}
				);
                        },
                        error: function (e) {
                            console.log("error", e);
                        }
                    })
                })
				} else {
				BusyIndicator.show(0);
                setTimeout(function () {
                    BusyIndicator.hide();
                    jQuery.ajax({
                        type: "GET",
                        headers: {
                            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                        },
                        contentType: "application/json",
                        url: that.URL + `/getAuditLogsPayout?PAYOUT_ID=${that.Payout_ID}`,
                        dataType: "json",
                        async: false,
                        success: function (data) {
							// Extract all data from the binding
				let aData = data.data
			
				 // Map and prepare data for export
				 var newData = aData.map((r) => ({
					Request_Type: r.REQUEST_MODE,
					Payout_ID: r.PAYOUT_ID,
					Description: r.DESCRIPTION,
					Old_Value: r.OLD_VALUE,
					New_Value: r.NEW_VALUE,
					Created_By: r.CREATED_BY,
					Created_At: r.CREATED_AT
				  }));

				// Create a JSON model with the retrieved data
				var aDataModel = new sap.ui.model.json.JSONModel(newData);
				that.getView().setModel(aDataModel, "myData");
		
				// Get the data from the model
				var myDataModel = that.getView().getModel("myData");
				var myResultsArray = myDataModel.getProperty("/");
		
				// Prompt user to confirm download
				sap.m.MessageBox.show(
					"Do you want to download the data?",
					sap.m.MessageBox.Icon.QUESTION,
					"Confirmation",
					[sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
					function (oAction) {
						// If user confirms, export data to Excel
						if (oAction === sap.m.MessageBox.Action.YES) {
							var workBook = XLSX.utils.book_new();
							var workSheet = XLSX.utils.json_to_sheet(myResultsArray);

							XLSX.utils.book_append_sheet(workBook, workSheet, "Audit Logs");
							var sFilename = "Audit Logs.xlsx";
							XLSX.writeFile(workBook, sFilename);
						}
					}
				);
                        },
                        error: function (e) {
                            console.log("error", e);
                        }
                    })
                })
			}} else {
				
				// Extract all data from the binding
				let aData = oBinding.getContexts().map(function (oContext) {
					return oContext.getObject();
				  });
				 // Map and prepare data for export
				 var newData = aData.map((r) => ({
					Request_Type: r.REQUEST_MODE,
					Payout_ID: r.PAYOUT_ID,
					Description: r.DESCRIPTION,
					Old_Value: r.OLD_VALUE,
					New_Value: r.NEW_VALUE,
					Created_By: r.CREATED_BY,
					Created_At: r.CREATED_AT
				  }));

				// Create a JSON model with the retrieved data
				var aDataModel = new sap.ui.model.json.JSONModel(newData);
				this.getView().setModel(aDataModel, "myData");
		
				// Get the data from the model
				var myDataModel = this.getView().getModel("myData");
				var myResultsArray = myDataModel.getProperty("/");
		
				// Prompt user to confirm download
				sap.m.MessageBox.show(
					"Do you want to download the data?",
					sap.m.MessageBox.Icon.QUESTION,
					"Confirmation",
					[sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
					function (oAction) {
						// If user confirms, export data to Excel
						if (oAction === sap.m.MessageBox.Action.YES) {
							var workBook = XLSX.utils.book_new();
							var workSheet = XLSX.utils.json_to_sheet(myResultsArray);

							XLSX.utils.book_append_sheet(workBook, workSheet, "Audit Logs");
							var sFilename = "Audit Logs.xlsx";
							XLSX.writeFile(workBook, sFilename);
						}
					}
				);
			}}
			} else {
				MessageBox.error("Please select the Payout ID or Created Date")
			}
		},

		onResetfilter: function(){
			this.byId("idIssueDate1").setValue("");
			this.byId("searchfields").setValue("");
			this.onLoadLogs();
			this.Payout_ID = "",
			this.StartDate = "",
			this.datefilter=[]
		}

    });
});